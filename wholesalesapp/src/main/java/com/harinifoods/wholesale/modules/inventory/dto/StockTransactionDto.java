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
public class StockTransactionDto {
    private Long id;
    private Long warehouseId;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private String transactionType;
    private BigDecimal quantity;
    private String referenceType;
    private Long referenceId;
    private LocalDateTime transactionDate;
    private Long createdBy;
}
