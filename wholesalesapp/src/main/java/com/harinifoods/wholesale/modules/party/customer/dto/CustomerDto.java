package com.harinifoods.wholesale.modules.party.customer.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerDto {
    private Long id;
    private String customerCode;
    private String name;
    private String mobile;
    private String email;
    private String gstNumber;
    private String panNumber;
    private BigDecimal creditLimit;
    private Integer creditDays;
    private String status;
    private Long customerGroupId;
    private String customerGroupName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CustomerAddressDto> addresses;
}
