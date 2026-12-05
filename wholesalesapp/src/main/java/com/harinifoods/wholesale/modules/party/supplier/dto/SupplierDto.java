package com.harinifoods.wholesale.modules.party.supplier.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupplierDto {
    private Long id;
    private String supplierCode;
    private String name;
    private String contactPerson;
    private String mobile;
    private String email;
    private String gstNumber;
    private String panNumber;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
