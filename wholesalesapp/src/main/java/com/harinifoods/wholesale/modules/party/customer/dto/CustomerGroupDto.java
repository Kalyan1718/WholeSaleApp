package com.harinifoods.wholesale.modules.party.customer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerGroupDto {
    private Long id;
    private String name;
    private String description;
    private String status;
}
