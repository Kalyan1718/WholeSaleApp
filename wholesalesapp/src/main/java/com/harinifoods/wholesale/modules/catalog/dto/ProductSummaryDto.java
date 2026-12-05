package com.harinifoods.wholesale.modules.catalog.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductSummaryDto {
    private Long id;
    private String name;
    private String productCode;
    private String description;
    private Long categoryId;
    private String categoryName;
    private Long parentCategoryId;
    private String parentCategoryName;
    private Long brandId;
    private String brandName;
    private String hsnCode;
    private BigDecimal gstRate;
    private String primaryImageUrl;
    private String status;

    @Builder.Default
    private List<ProductVariantDto> variants = new ArrayList<>();
}
