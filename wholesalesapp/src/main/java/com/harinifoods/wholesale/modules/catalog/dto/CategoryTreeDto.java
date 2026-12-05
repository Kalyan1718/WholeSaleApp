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
public class CategoryTreeDto {
    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private Integer sortOrder;
    @Builder.Default
    private List<CategoryTreeDto> subcategories = new ArrayList<>();
}
