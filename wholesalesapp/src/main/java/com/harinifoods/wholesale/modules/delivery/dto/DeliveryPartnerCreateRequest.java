package com.harinifoods.wholesale.modules.delivery.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryPartnerCreateRequest {

    @NotBlank(message = "Delivery partner name is required")
    private String name;

    @NotBlank(message = "Mobile number is required")
    private String mobile;

    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private String partnerCode;
    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;
    private String city;
}
