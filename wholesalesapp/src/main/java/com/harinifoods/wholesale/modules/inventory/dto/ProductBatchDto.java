package com.harinifoods.wholesale.modules.inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductBatchDto {
    private Long id;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private Long warehouseId;
    private String batchNumber;
    private String lotNumber;
    private LocalDate manufacturingDate;
    private LocalDate expiryDate;
    private BigDecimal quantity;
    private BigDecimal purchasePrice;
    private String status;
}
