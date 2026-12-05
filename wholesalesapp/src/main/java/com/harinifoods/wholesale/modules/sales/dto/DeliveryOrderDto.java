package com.harinifoods.wholesale.modules.sales.dto;

import java.time.LocalDate;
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
public class DeliveryOrderDto {
    private Long id;
    private String deliveryNumber;
    private Long salesOrderId;
    private String orderNumber;
    private Long warehouseId;
    private String warehouseName;
    private LocalDate deliveryDate;
    private Long vehicleId;
    private Long driverId;
    private String status;
    private Long createdBy;
    private LocalDateTime createdAt;
    private List<DeliveryOrderItemDto> items;
}
