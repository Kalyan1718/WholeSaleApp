package com.harinifoods.wholesale.modules.delivery.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryPartnerDto {
    private Long id;
    private String partnerCode;
    private String name;
    private String mobile;
    private String email;
    private String vehicleType;
    private String vehicleNumber;
    private String licenseNumber;
    private String city;
    private String status;
    private String availabilityStatus;
    private LocalDateTime createdAt;
}
