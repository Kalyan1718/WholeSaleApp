package com.harinifoods.wholesale.modules.sales.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesOrderItemDto {
    private Long id;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private BigDecimal totalPrice;

    public SalesOrderItemDto(Long productVariantId, Integer quantity) {
        this.productVariantId = productVariantId;
        this.quantity = quantity != null ? BigDecimal.valueOf(quantity) : BigDecimal.ONE;
    }

    public SalesOrderItemDto(Long productVariantId, BigDecimal quantity, BigDecimal unitPrice, BigDecimal totalPrice) {
        this.productVariantId = productVariantId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.totalPrice = totalPrice;
    }
}
