package com.harinifoods.wholesale.modules.pricing.dto;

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
public class CustomerProductPriceDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long productVariantId;
    private String variantName;
    private String sku;
    private BigDecimal price;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private String status;
}
