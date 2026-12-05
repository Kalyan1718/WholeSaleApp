package com.harinifoods.wholesale.modules.procurement.dto;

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
public class GoodsReceiptItemDto {
    private Long id;
    private Long purchaseOrderItemId;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private Long batchId;
    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private LocalDate expiryDate;
}
