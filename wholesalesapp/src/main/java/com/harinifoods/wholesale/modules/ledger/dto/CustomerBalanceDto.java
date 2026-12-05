package com.harinifoods.wholesale.modules.ledger.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerBalanceDto {
    private Long customerId;
    private String customerName;
    private BigDecimal creditLimit;
    private Integer creditDays;
    private BigDecimal outstandingBalance;
    private BigDecimal availableCredit;
}
