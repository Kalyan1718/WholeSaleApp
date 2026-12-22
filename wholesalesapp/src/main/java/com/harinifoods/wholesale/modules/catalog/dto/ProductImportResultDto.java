package com.harinifoods.wholesale.modules.catalog.dto;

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
public class ProductImportResultDto {
    private int rowsProcessed;
    private int productsCreated;
    private int productsUpdated;
    private int variantsCreated;
    private int variantsUpdated;

    @Builder.Default
    private List<String> errors = new ArrayList<>();
}
