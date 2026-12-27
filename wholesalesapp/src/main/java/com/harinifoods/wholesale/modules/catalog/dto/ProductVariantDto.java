package com.harinifoods.wholesale.modules.catalog.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import com.harinifoods.wholesale.modules.pricing.dto.PriceTierDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantDto {
    private Long id;
    private String sku;
    private String variantName;
    private BigDecimal packSize;
    private Long unitId;
    private String unitName;
    private String unitSymbol;
    private BigDecimal mrp;
    private String status;

    private BigDecimal basePrice;
    private BigDecimal pricePerUnit;
    private String pricePerUnitLabel;
    private BigDecimal availableQty;
    @Builder.Default
    private List<PriceTierDto> tiers = new ArrayList<>();
}
