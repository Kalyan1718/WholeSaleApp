package com.harinifoods.wholesale.modules.pricing.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceTierDto {
    private BigDecimal minQuantity;
    private BigDecimal maxQuantity;
    private BigDecimal price;
    private String label;
}
