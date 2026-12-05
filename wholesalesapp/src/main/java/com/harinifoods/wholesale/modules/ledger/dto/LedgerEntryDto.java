package com.harinifoods.wholesale.modules.ledger.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LedgerEntryDto {
    private Long id;
    private Long customerId;
    private String customerName;
    private Long invoiceId;
    private Long paymentId;
    private LocalDate transactionDate;
    private String transactionType;
    private BigDecimal debitAmount;
    private BigDecimal creditAmount;
    private BigDecimal balance;
    private String description;
    private LocalDateTime createdAt;
}
