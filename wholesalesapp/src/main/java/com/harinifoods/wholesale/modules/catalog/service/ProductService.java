package com.harinifoods.wholesale.modules.catalog.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.dto.PageResponse;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.dto.ProductCreateRequest;
import com.harinifoods.wholesale.modules.catalog.dto.ProductSummaryDto;
import com.harinifoods.wholesale.modules.catalog.dto.ProductVariantDto;
import com.harinifoods.wholesale.modules.catalog.model.Brand;
import com.harinifoods.wholesale.modules.catalog.model.Category;
import com.harinifoods.wholesale.modules.catalog.model.Product;
import com.harinifoods.wholesale.modules.catalog.model.ProductImage;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.model.Unit;
import com.harinifoods.wholesale.modules.catalog.repo.BrandRepository;
import com.harinifoods.wholesale.modules.catalog.repo.CategoryRepository;
import com.harinifoods.wholesale.modules.catalog.repo.ProductRepository;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.catalog.repo.UnitRepository;
import com.harinifoods.wholesale.modules.inventory.repo.InventoryRepository;
import com.harinifoods.wholesale.modules.pricing.dto.PriceTierDto;
import com.harinifoods.wholesale.modules.pricing.model.PriceList;
import com.harinifoods.wholesale.modules.pricing.model.ProductPrice;
import com.harinifoods.wholesale.modules.pricing.repo.PriceListRepository;
import com.harinifoods.wholesale.modules.pricing.repo.ProductPriceRepository;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final UnitRepository unitRepository;
    private final ProductVariantRepository productVariantRepository;
    private final ProductPriceRepository productPriceRepository;
    private final PriceListRepository priceListRepository;
    private final InventoryRepository inventoryRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            UnitRepository unitRepository,
            ProductVariantRepository productVariantRepository,
            ProductPriceRepository productPriceRepository,
            PriceListRepository priceListRepository,
            InventoryRepository inventoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.unitRepository = unitRepository;
        this.productVariantRepository = productVariantRepository;
        this.productPriceRepository = productPriceRepository;
        this.priceListRepository = priceListRepository;
        this.inventoryRepository = inventoryRepository;
    }

    public PageResponse<ProductSummaryDto> searchProducts(Long categoryId, Long brandId, String keyword, Pageable pageable) {
        List<Long> categoryIds = null;
        if (categoryId != null) {
            categoryIds = categoryRepository.findAllSubcategoryIdsRecursive(categoryId);
            if (categoryIds.isEmpty()) {
                categoryIds = List.of(categoryId);
            }
        }

        Page<Product> page = productRepository.searchProducts(categoryIds, brandId, keyword, pageable);
        List<Long> variantIds = page.getContent().stream()
                .flatMap(p -> p.getVariants().stream())
                .map(ProductVariant::getId)
                .collect(Collectors.toList());

        Map<Long, List<ProductPrice>> priceMap = variantIds.isEmpty() ? Map.of() :
                productPriceRepository.findActiveTiersByVariantIds(variantIds).stream()
                        .collect(Collectors.groupingBy(pp -> pp.getProductVariant().getId()));

        Map<Long, BigDecimal> stockMap = loadStockMap(variantIds);

        Page<ProductSummaryDto> dtoPage = page.map(p -> mapToSummaryDto(p, priceMap, stockMap));
        return PageResponse.from(dtoPage);
    }

    public ProductSummaryDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));

        List<Long> variantIds = product.getVariants().stream().map(ProductVariant::getId).toList();
        Map<Long, List<ProductPrice>> priceMap = variantIds.isEmpty() ? Map.of() :
                productPriceRepository.findActiveTiersByVariantIds(variantIds).stream()
                        .collect(Collectors.groupingBy(pp -> pp.getProductVariant().getId()));

        Map<Long, BigDecimal> stockMap = loadStockMap(variantIds);

        return mapToSummaryDto(product, priceMap, stockMap);
    }

    private Map<Long, BigDecimal> loadStockMap(List<Long> variantIds) {
        if (variantIds == null || variantIds.isEmpty()) {
            return Map.of();
        }
        return inventoryRepository.sumAvailableQtyByVariantIds(variantIds).stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],
                        row -> row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO
                ));
    }

    @Transactional
    public ProductSummaryDto createProduct(ProductCreateRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        Brand brand = null;
        if (request.getBrandId() != null) {
            brand = brandRepository.findById(request.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found with ID: " + request.getBrandId()));
        }

        Product product = Product.builder()
                .name(request.getName().trim())
                .productCode(request.getProductCode())
                .description(request.getDescription())
                .category(category)
                .brand(brand)
                .hsnCode(request.getHsnCode())
                .gstRate(request.getGstRate() != null ? request.getGstRate() : BigDecimal.ZERO)
                .status("Active")
                .build();

        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            ProductImage image = ProductImage.builder()
                    .product(product)
                    .imageUrl(request.getImageUrl())
                    .imageType("Thumbnail")
                    .isPrimary(true)
                    .sortOrder(1)
                    .build();
            product.getImages().add(image);
        }

        Product savedProduct = productRepository.save(product);

        PriceList defaultPriceList = priceListRepository.findByIsDefaultTrueAndStatus("Active")
                .orElse(null);

        if (request.getVariants() != null) {
            for (ProductCreateRequest.VariantCreateRequest varReq : request.getVariants()) {
                Unit unit = null;
                if (varReq.getUnitId() != null) {
                    unit = unitRepository.findById(varReq.getUnitId()).orElse(null);
                }

                ProductVariant variant = ProductVariant.builder()
                        .product(savedProduct)
                        .variantName(varReq.getVariantName())
                        .sku(varReq.getSku())
                        .unit(unit)
                        .packSize(varReq.getPackSize() != null ? varReq.getPackSize() : BigDecimal.ONE)
                        .mrp(varReq.getMrp())
                        .status("Active")
                        .build();

                ProductVariant savedVariant = productVariantRepository.save(variant);

                // Add base price tier
                if (varReq.getBasePrice() != null && defaultPriceList != null) {
                    ProductPrice basePrice = ProductPrice.builder()
                            .productVariant(savedVariant)
                            .priceList(defaultPriceList)
                            .minQuantity(BigDecimal.ONE)
                            .price(varReq.getBasePrice())
                            .status("Active")
                            .build();
                    productPriceRepository.save(basePrice);
                }

                // Add wholesale bulk break tiers
                if (varReq.getTiers() != null && defaultPriceList != null) {
                    for (PriceTierDto tierDto : varReq.getTiers()) {
                        ProductPrice bulkTier = ProductPrice.builder()
                                .productVariant(savedVariant)
                                .priceList(defaultPriceList)
                                .minQuantity(tierDto.getMinQuantity())
                                .maxQuantity(tierDto.getMaxQuantity())
                                .price(tierDto.getPrice())
                                .status("Active")
                                .build();
                        productPriceRepository.save(bulkTier);
                    }
                }
            }
        }

        return getProductById(savedProduct.getId());
    }

    private ProductSummaryDto mapToSummaryDto(Product product, Map<Long, List<ProductPrice>> priceMap, Map<Long, BigDecimal> stockMap) {
        String primaryImage = product.getImages().stream()
                .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse(product.getImages().isEmpty() ? null : product.getImages().get(0).getImageUrl());

        List<ProductVariantDto> variantDtos = product.getVariants().stream()
                .filter(v -> "Active".equalsIgnoreCase(v.getStatus()))
                .map(v -> {
                    List<ProductPrice> tiers = priceMap.getOrDefault(v.getId(), List.of());
                    BigDecimal basePrice = tiers.stream()
                            .filter(t -> t.getMinQuantity().compareTo(BigDecimal.ONE) <= 0)
                            .map(ProductPrice::getPrice)
                            .findFirst()
                            .orElse(v.getMrp());

                    List<PriceTierDto> tierDtos = tiers.stream().map(t -> {
                        String label = t.getMinQuantity().compareTo(BigDecimal.ONE) > 0 ?
                                (t.getMinQuantity().intValue() + "+ units @ \u20B9" + t.getPrice()) :
                                ("1 unit @ \u20B9" + t.getPrice());
                        return PriceTierDto.builder()
                                .minQuantity(t.getMinQuantity())
                                .maxQuantity(t.getMaxQuantity())
                                .price(t.getPrice())
                                .label(label)
                                .build();
                    }).collect(Collectors.toList());

                    String unitName = v.getUnit() != null ? v.getUnit().getName() : null;
                    String unitSymbol = v.getUnit() != null ? v.getUnit().getShortName() : null;
                    PerUnitRate perUnit = computePerUnitRate(basePrice, v.getPackSize(), unitSymbol, unitName, v.getVariantName());

                    return ProductVariantDto.builder()
                            .id(v.getId())
                            .sku(v.getSku())
                            .variantName(v.getVariantName())
                            .packSize(v.getPackSize())
                            .unitId(v.getUnit() != null ? v.getUnit().getId() : null)
                            .unitName(unitName)
                            .unitSymbol(unitSymbol)
                            .mrp(v.getMrp())
                            .status(v.getStatus())
                            .basePrice(basePrice)
                            .pricePerUnit(perUnit != null ? perUnit.rate() : null)
                            .pricePerUnitLabel(perUnit != null ? perUnit.label() : null)
                            .availableQty(stockMap.get(v.getId()))
                            .tiers(tierDtos)
                            .build();
                }).collect(Collectors.toList());

        Long parentCategoryId = (product.getCategory() != null && product.getCategory().getParent() != null)
                ? product.getCategory().getParent().getId() : null;
        String parentCategoryName = (product.getCategory() != null && product.getCategory().getParent() != null)
                ? product.getCategory().getParent().getName() : null;

        return ProductSummaryDto.builder()
                .id(product.getId())
                .name(product.getName())
                .productCode(product.getProductCode())
                .description(product.getDescription())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .parentCategoryId(parentCategoryId)
                .parentCategoryName(parentCategoryName)
                .brandId(product.getBrand() != null ? product.getBrand().getId() : null)
                .brandName(product.getBrand() != null ? product.getBrand().getName() : null)
                .hsnCode(product.getHsnCode())
                .gstRate(product.getGstRate())
                .primaryImageUrl(primaryImage)
                .status(product.getStatus())
                .variants(variantDtos)
                .build();
    }

    private record PerUnitRate(BigDecimal rate, String label) {}

    private static final Pattern VARIANT_UNIT_PATTERN =
            Pattern.compile("(\\d+(?:\\.\\d+)?)\\s*(kg|kgs|gm|gms|g|l|ltr|ltrs|ml)\\b", Pattern.CASE_INSENSITIVE);

    private PerUnitRate computePerUnitRate(
            BigDecimal basePrice,
            BigDecimal packSize,
            String unitSymbol,
            String unitName,
            String variantName) {
        if (basePrice == null || basePrice.compareTo(BigDecimal.ZERO) <= 0) {
            return null;
        }

        BigDecimal size = packSize;
        String sym = (unitSymbol != null && !unitSymbol.isBlank())
                ? unitSymbol.trim().toLowerCase(Locale.ROOT)
                : (unitName != null ? unitName.trim().toLowerCase(Locale.ROOT) : "");

        boolean isPackageUnit = sym.isEmpty() || List.of("bag", "tin", "pk", "pack", "box").contains(sym);
        if (size == null || size.compareTo(BigDecimal.ZERO) <= 0 || isPackageUnit) {
            if (variantName != null) {
                Matcher matcher = VARIANT_UNIT_PATTERN.matcher(variantName);
                if (matcher.find()) {
                    size = new BigDecimal(matcher.group(1));
                    sym = matcher.group(2).toLowerCase(Locale.ROOT);
                }
            }
        }

        if (size == null || size.compareTo(BigDecimal.ZERO) <= 0) {
            return null;
        }

        if (List.of("gm", "gms", "g", "gram", "grams").contains(sym)) {
            BigDecimal kgSize = size.divide(BigDecimal.valueOf(1000), 6, RoundingMode.HALF_UP);
            return new PerUnitRate(basePrice.divide(kgSize, 2, RoundingMode.HALF_UP), "kg");
        }
        if (List.of("ml", "milliliter", "milliliters").contains(sym)) {
            BigDecimal ltrSize = size.divide(BigDecimal.valueOf(1000), 6, RoundingMode.HALF_UP);
            return new PerUnitRate(basePrice.divide(ltrSize, 2, RoundingMode.HALF_UP), "ltr");
        }
        if (List.of("kg", "kgs", "kilogram", "kilograms").contains(sym)) {
            return new PerUnitRate(basePrice.divide(size, 2, RoundingMode.HALF_UP), "kg");
        }
        if (List.of("l", "ltr", "ltrs", "liter", "liters", "litre", "litres").contains(sym)) {
            return new PerUnitRate(basePrice.divide(size, 2, RoundingMode.HALF_UP), "ltr");
        }

        return new PerUnitRate(basePrice.divide(size, 2, RoundingMode.HALF_UP), sym.isEmpty() ? "unit" : sym);
    }
}
