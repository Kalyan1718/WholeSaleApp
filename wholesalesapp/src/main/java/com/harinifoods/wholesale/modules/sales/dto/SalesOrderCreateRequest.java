package com.harinifoods.wholesale.modules.sales.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalesOrderCreateRequest {
    private Long customerId;
    private Long warehouseId;
    private String paymentMethod;
    private List<SalesOrderItemDto> items;
}