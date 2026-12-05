package com.harinifoods.wholesale.modules.procurement.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GoodsReceiptCreateRequest {

    @NotNull(message = "Purchase order ID is required")
    private Long purchaseOrderId;

    private LocalDate receiptDate;

    @NotEmpty(message = "Goods receipt must have at least one received item")
    private List<@Valid GoodsReceiptItemRequest> items;
}
