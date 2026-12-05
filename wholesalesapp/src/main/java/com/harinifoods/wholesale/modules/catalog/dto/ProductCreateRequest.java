package com.harinifoods.wholesale.modules.catalog.dto;

import java.math.BigDecimal;
import java.util.List;

import com.harinifoods.wholesale.modules.pricing.dto.PriceTierDto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateRequest {

    @NotBlank(message = "Product name is required")
    private String name;

    private String productCode;
    private String description;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private Long brandId;
    private String hsnCode;
    private BigDecimal gstRate;
    private String imageUrl;

    private List<VariantCreateRequest> variants;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantCreateRequest {
        private String variantName;
        private String sku;
        private Long unitId;
        private BigDecimal packSize;
        private BigDecimal mrp;
        private BigDecimal basePrice;
        private List<PriceTierDto> tiers;
    }
}
