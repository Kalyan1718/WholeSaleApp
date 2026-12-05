package com.harinifoods.wholesale.modules.pricing.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;
import com.harinifoods.wholesale.modules.pricing.dto.CustomerProductPriceDto;
import com.harinifoods.wholesale.modules.pricing.dto.CustomerProductPriceRequest;
import com.harinifoods.wholesale.modules.pricing.dto.PriceTierDto;
import com.harinifoods.wholesale.modules.pricing.model.CustomerProductPrice;
import com.harinifoods.wholesale.modules.pricing.model.ProductPrice;
import com.harinifoods.wholesale.modules.pricing.repo.CustomerProductPriceRepository;
import com.harinifoods.wholesale.modules.pricing.repo.ProductPriceRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PricingService {

    private final ProductPriceRepository productPriceRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CustomerProductPriceRepository customerProductPriceRepository;
    private final CustomerRepository customerRepository;

    /**
     * Finds the applicable unit price for a given variant and order quantity based on tiered volume pricing.
     * Falls back to ProductVariant MRP if no tier matches.
     */
    public BigDecimal calculateUnitPrice(Long variantId, BigDecimal quantity) {
        List<ProductPrice> tiers = productPriceRepository.findActiveTiersByVariantId(variantId);

        if (tiers != null && !tiers.isEmpty()) {
            ProductPrice matchedTier = null;
            for (ProductPrice tier : tiers) {
                boolean minSatisfied = tier.getMinQuantity() == null || quantity.compareTo(tier.getMinQuantity()) >= 0;
                boolean maxSatisfied = tier.getMaxQuantity() == null || quantity.compareTo(tier.getMaxQuantity()) <= 0;
                if (minSatisfied && maxSatisfied) {
                    matchedTier = tier;
                }
            }
            if (matchedTier != null) {
                return matchedTier.getPrice();
            }
            ProductPrice lastTier = tiers.get(tiers.size() - 1);
            if (lastTier.getMinQuantity() != null && quantity.compareTo(lastTier.getMinQuantity()) >= 0) {
                return lastTier.getPrice();
            }
            return tiers.get(0).getPrice();
        }

        ProductVariant variant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Variant not found with id: " + variantId));
        return variant.getMrp() != null ? variant.getMrp() : BigDecimal.ZERO;
    }

    /**
     * Calculates unit price for a specific customer, checking contract rate first, then volume tiers.
     */
    public BigDecimal calculateUnitPriceForCustomer(Long customerId, Long variantId, BigDecimal quantity) {
        if (customerId != null) {
            Optional<CustomerProductPrice> custom = customerProductPriceRepository
                    .findActiveCustomerPrice(customerId, variantId, LocalDate.now());
            if (custom.isPresent()) {
                return custom.get().getPrice();
            }
        }
        return calculateUnitPrice(variantId, quantity);
    }

    public List<PriceTierDto> getPriceTiers(Long variantId) {
        List<ProductPrice> tiers = productPriceRepository.findActiveTiersByVariantId(variantId);
        return tiers.stream().map(tier -> {
            String label;
            if (tier.getMaxQuantity() != null) {
                label = tier.getMinQuantity().stripTrailingZeros().toPlainString() + "-" 
                      + tier.getMaxQuantity().stripTrailingZeros().toPlainString() + " units @ â‚¹" + tier.getPrice();
            } else {
                label = tier.getMinQuantity().stripTrailingZeros().toPlainString() + "+ units @ â‚¹" + tier.getPrice();
            }
            return PriceTierDto.builder()
                    .minQuantity(tier.getMinQuantity())
                    .maxQuantity(tier.getMaxQuantity())
                    .price(tier.getPrice())
                    .label(label)
                    .build();
        }).collect(Collectors.toList());
    }

    public List<CustomerProductPriceDto> getCustomerPrices(Long customerId) {
        return customerProductPriceRepository.findByCustomerId(customerId).stream()
                .map(this::toCustomerPriceDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public CustomerProductPriceDto createCustomerPrice(CustomerProductPriceRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.getCustomerId()));
        ProductVariant variant = productVariantRepository.findById(request.getProductVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("Product Variant not found with ID: " + request.getProductVariantId()));

        CustomerProductPrice price = CustomerProductPrice.builder()
                .customer(customer)
                .productVariant(variant)
                .price(request.getPrice())
                .effectiveFrom(request.getEffectiveFrom() != null ? request.getEffectiveFrom() : LocalDate.now())
                .effectiveTo(request.getEffectiveTo())
                .status(request.getStatus() != null ? request.getStatus() : "Active")
                .build();

        CustomerProductPrice saved = customerProductPriceRepository.save(price);
        return toCustomerPriceDto(saved);
    }

    public CustomerProductPriceDto toCustomerPriceDto(CustomerProductPrice cpp) {
        if (cpp == null) return null;
        return CustomerProductPriceDto.builder()
                .id(cpp.getId())
                .customerId(cpp.getCustomer() != null ? cpp.getCustomer().getId() : null)
                .customerName(cpp.getCustomer() != null ? cpp.getCustomer().getName() : null)
                .productVariantId(cpp.getProductVariant() != null ? cpp.getProductVariant().getId() : null)
                .variantName(cpp.getProductVariant() != null ? cpp.getProductVariant().getVariantName() : null)
                .sku(cpp.getProductVariant() != null ? cpp.getProductVariant().getSku() : null)
                .price(cpp.getPrice())
                .effectiveFrom(cpp.getEffectiveFrom())
                .effectiveTo(cpp.getEffectiveTo())
                .status(cpp.getStatus())
                .build();
    }
}
