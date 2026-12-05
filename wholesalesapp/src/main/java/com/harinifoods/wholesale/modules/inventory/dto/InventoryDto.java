package com.harinifoods.wholesale.modules.inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryDto {
    private Long id;
    private Long warehouseId;
    private String warehouseName;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private BigDecimal availableQty;
    private BigDecimal reservedQty;
    private BigDecimal damagedQty;
    private BigDecimal reorderLevel;
    private LocalDateTime updatedAt;
}
