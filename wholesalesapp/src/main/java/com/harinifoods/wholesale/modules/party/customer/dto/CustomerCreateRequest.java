package com.harinifoods.wholesale.modules.party.customer.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerCreateRequest {
    private String customerCode;

    @NotBlank(message = "Customer name is required")
    private String name;

    private String mobile;
    private String email;
    private String gstNumber;
    private String panNumber;
    private BigDecimal creditLimit;
    private Integer creditDays;
    private Long customerGroupId;
    private String status;

    // Optional initial address fields
    private String addressType;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String district;
    private String state;
    private String pincode;
}
