package com.harinifoods.wholesale.modules.sales.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryOrderCreateRequest {

    @NotNull(message = "Sales order ID is required")
    private Long salesOrderId;

    private Long warehouseId;
    private LocalDate deliveryDate;
    private Long vehicleId;
    private Long driverId;
}
