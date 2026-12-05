package com.harinifoods.wholesale.modules.inventory.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryUpdateRequest {
    private Long productVariantId;
    private Long warehouseId;
    private BigDecimal adjustment; // positive to add stock, negative to deduct
}
