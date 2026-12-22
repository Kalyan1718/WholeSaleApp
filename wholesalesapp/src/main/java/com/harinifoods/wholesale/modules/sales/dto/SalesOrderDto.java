package com.harinifoods.wholesale.modules.sales.dto;

import java.math.BigDecimal;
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
public class SalesOrderDto {
    private Long id;
    private String orderNumber;
    private Long customerId;
    private String customerName;
    private Long warehouseId;
    private LocalDate orderDate;
    private LocalDate requiredDelivery;
    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String status;
    private Long deliveryPartnerId;
    private String deliveryPartnerName;
    private String deliveryAssignmentStatus;
    private String deliveryRejectionReason;
    private LocalDateTime createdAt;
    private List<SalesOrderItemDto> items;
}
