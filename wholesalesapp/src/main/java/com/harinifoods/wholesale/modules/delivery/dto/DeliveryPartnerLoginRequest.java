package com.harinifoods.wholesale.modules.delivery.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Delivery partner login request")
public class DeliveryPartnerLoginRequest {
    private String mobile;
    private String password;
}
