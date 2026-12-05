package com.harinifoods.wholesale.modules.inventory.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.InsufficientStockException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;
import com.harinifoods.wholesale.modules.catalog.repo.ProductVariantRepository;
import com.harinifoods.wholesale.modules.inventory.dto.InventoryDto;
import com.harinifoods.wholesale.modules.inventory.dto.InventoryUpdateRequest;
import com.harinifoods.wholesale.modules.inventory.dto.ProductBatchCreateRequest;
import com.harinifoods.wholesale.modules.inventory.dto.ProductBatchDto;
import com.harinifoods.wholesale.modules.inventory.dto.StockTransactionDto;
import com.harinifoods.wholesale.modules.inventory.model.Inventory;
import com.harinifoods.wholesale.modules.inventory.model.ProductBatch;
import com.harinifoods.wholesale.modules.inventory.model.StockTransaction;
import com.harinifoods.wholesale.modules.inventory.model.Warehouse;
import com.harinifoods.wholesale.modules.inventory.repo.InventoryRepository;
import com.harinifoods.wholesale.modules.inventory.repo.ProductBatchRepository;
import com.harinifoods.wholesale.modules.inventory.repo.StockTransactionRepository;
import com.harinifoods.wholesale.modules.inventory.repo.WarehouseRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductVariantRepository productVariantRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductBatchRepository productBatchRepository;
    private final StockTransactionRepository stockTransactionRepository;

    public List<InventoryDto> listAll() {
        return inventoryRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public InventoryDto getById(Long id) {
        Inventory inventory = inventoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found with id: " + id));
        return toDto(inventory);
    }

    public InventoryDto getByWarehouseAndVariant(Long warehouseId, Long variantId) {
        Inventory inventory = inventoryRepository.findByWarehouseIdAndProductVariantId(warehouseId, variantId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for warehouse " + warehouseId + " and variant " + variantId));
        return toDto(inventory);
    }

    @Transactional
    public InventoryDto adjustStock(InventoryUpdateRequest request) {
        ProductVariant variant = productVariantRepository.findById(request.getProductVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant not found with id: " + request.getProductVariantId()));
        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        Inventory inventory = inventoryRepository.findByWarehouseIdAndProductVariantId(
                warehouse.getId(), variant.getId())
                .orElseGet(() -> Inventory.builder()
                        .productVariant(variant)
                        .warehouse(warehouse)
                        .availableQty(BigDecimal.ZERO)
                        .reservedQty(BigDecimal.ZERO)
                        .damagedQty(BigDecimal.ZERO)
                        .build());

        BigDecimal currentAvailable = inventory.getAvailableQty() != null ? inventory.getAvailableQty() : BigDecimal.ZERO;
        BigDecimal adjustment = request.getAdjustment() != null ? request.getAdjustment() : BigDecimal.ZERO;
        BigDecimal newQty = currentAvailable.add(adjustment);

        if (newQty.compareTo(BigDecimal.ZERO) < 0) {
            throw new InsufficientStockException("Insufficient stock for variant " + variant.getId() 
                    + ": requested deduction " + adjustment.abs() + ", currently available " + currentAvailable);
        }

        inventory.setAvailableQty(newQty);
        inventory.setUpdatedAt(LocalDateTime.now());
        Inventory saved = inventoryRepository.save(inventory);

        // Record Stock Audit Transaction
        StockTransaction tx = StockTransaction.builder()
                .warehouse(warehouse)
                .productVariant(variant)
                .transactionType(adjustment.compareTo(BigDecimal.ZERO) >= 0 ? "IN" : "OUT")
                .quantity(adjustment.abs())
                .referenceType("ADJUSTMENT")
                .referenceId(saved.getId())
                .transactionDate(LocalDateTime.now())
                .build();
        stockTransactionRepository.save(tx);

        return toDto(saved);
    }

    public List<ProductBatchDto> getBatchesByVariant(Long variantId) {
        return productBatchRepository.findByProductVariantId(variantId).stream()
                .map(this::toBatchDto)
                .collect(Collectors.toList());
    }

    public List<ProductBatchDto> getBatchesByWarehouse(Long warehouseId) {
        return productBatchRepository.findByWarehouseId(warehouseId).stream()
                .map(this::toBatchDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductBatchDto createBatch(ProductBatchCreateRequest request) {
        ProductVariant variant = productVariantRepository.findById(request.getProductVariantId())
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant not found with id: " + request.getProductVariantId()));
        Warehouse warehouse = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse not found with id: " + request.getWarehouseId()));

        ProductBatch batch = ProductBatch.builder()
                .productVariant(variant)
                .warehouse(warehouse)
                .batchNumber(request.getBatchNumber())
                .lotNumber(request.getLotNumber())
                .manufacturingDate(request.getManufacturingDate())
                .expiryDate(request.getExpiryDate())
                .quantity(request.getQuantity())
                .purchasePrice(request.getPurchasePrice())
                .status(request.getStatus() != null ? request.getStatus() : "Active")
                .build();

        ProductBatch saved = productBatchRepository.save(batch);
        return toBatchDto(saved);
    }

    public List<StockTransactionDto> getTransactionsByWarehouse(Long warehouseId) {
        return stockTransactionRepository.findByWarehouseIdOrderByTransactionDateDesc(warehouseId).stream()
                .map(this::toTransactionDto)
                .collect(Collectors.toList());
    }

    public List<StockTransactionDto> getTransactionsByVariant(Long variantId) {
        return stockTransactionRepository.findByProductVariantIdOrderByTransactionDateDesc(variantId).stream()
                .map(this::toTransactionDto)
                .collect(Collectors.toList());
    }

    public ProductBatchDto toBatchDto(ProductBatch b) {
        if (b == null) return null;
        return ProductBatchDto.builder()
                .id(b.getId())
                .productVariantId(b.getProductVariant() != null ? b.getProductVariant().getId() : null)
                .variantName(b.getProductVariant() != null ? b.getProductVariant().getVariantName() : null)
                .sku(b.getProductVariant() != null ? b.getProductVariant().getSku() : null)
                .warehouseId(b.getWarehouse() != null ? b.getWarehouse().getId() : null)
                .batchNumber(b.getBatchNumber())
                .lotNumber(b.getLotNumber())
                .manufacturingDate(b.getManufacturingDate())
                .expiryDate(b.getExpiryDate())
                .quantity(b.getQuantity())
                .purchasePrice(b.getPurchasePrice())
                .status(b.getStatus())
                .build();
    }

    public StockTransactionDto toTransactionDto(StockTransaction tx) {
        if (tx == null) return null;
        return StockTransactionDto.builder()
                .id(tx.getId())
                .warehouseId(tx.getWarehouse() != null ? tx.getWarehouse().getId() : null)
                .productVariantId(tx.getProductVariant() != null ? tx.getProductVariant().getId() : null)
                .variantName(tx.getProductVariant() != null ? tx.getProductVariant().getVariantName() : null)
                .sku(tx.getProductVariant() != null ? tx.getProductVariant().getSku() : null)
                .transactionType(tx.getTransactionType())
                .quantity(tx.getQuantity())
                .referenceType(tx.getReferenceType())
                .referenceId(tx.getReferenceId())
                .transactionDate(tx.getTransactionDate())
                .createdBy(tx.getCreatedBy())
                .build();
    }

    private InventoryDto toDto(Inventory inv) {
        return InventoryDto.builder()
                .id(inv.getId())
                .warehouseId(inv.getWarehouse() != null ? inv.getWarehouse().getId() : null)
                .warehouseName(inv.getWarehouse() != null ? inv.getWarehouse().getName() : null)
                .productVariantId(inv.getProductVariant() != null ? inv.getProductVariant().getId() : null)
                .variantName(inv.getProductVariant() != null ? inv.getProductVariant().getVariantName() : null)
                .sku(inv.getProductVariant() != null ? inv.getProductVariant().getSku() : null)
                .availableQty(inv.getAvailableQty())
                .reservedQty(inv.getReservedQty())
                .damagedQty(inv.getDamagedQty())
                .reorderLevel(inv.getReorderLevel())
                .updatedAt(inv.getUpdatedAt())
                .build();
    }
}
