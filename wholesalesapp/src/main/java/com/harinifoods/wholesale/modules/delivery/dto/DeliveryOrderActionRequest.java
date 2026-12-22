package com.harinifoods.wholesale.modules.delivery.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryOrderActionRequest {
    private String status;
    private String reason;
}
