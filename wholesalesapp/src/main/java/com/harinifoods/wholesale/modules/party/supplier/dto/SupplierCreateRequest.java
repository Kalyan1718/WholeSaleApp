package com.harinifoods.wholesale.modules.party.supplier.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupplierCreateRequest {
    private String supplierCode;

    @NotBlank(message = "Supplier name is required")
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
}
