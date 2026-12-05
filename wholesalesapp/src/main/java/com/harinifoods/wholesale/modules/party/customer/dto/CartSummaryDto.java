package com.harinifoods.wholesale.modules.party.customer.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartSummaryDto {
    private Long customerId;
    private String customerName;
    private Integer totalItems;
    private BigDecimal totalQuantity;
    private BigDecimal estimatedTotal;
    private List<CartItemDto> items;
}
