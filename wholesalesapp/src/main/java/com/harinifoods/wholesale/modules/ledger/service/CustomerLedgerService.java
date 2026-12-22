package com.harinifoods.wholesale.modules.ledger.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.ledger.dto.CustomerBalanceDto;
import com.harinifoods.wholesale.modules.ledger.dto.LedgerEntryDto;
import com.harinifoods.wholesale.modules.ledger.model.CustomerLedger;
import com.harinifoods.wholesale.modules.ledger.repo.CustomerLedgerRepository;
import com.harinifoods.wholesale.modules.party.customer.model.Customer;
import com.harinifoods.wholesale.modules.party.customer.repo.CustomerRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerLedgerService {

    private final CustomerLedgerRepository customerLedgerRepository;
    private final CustomerRepository customerRepository;

    public List<LedgerEntryDto> listByCustomer(Long customerId) {
        return customerLedgerRepository.findByCustomerIdOrderByTransactionDateDescCreatedAtDescIdDesc(customerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public BigDecimal getCurrentBalance(Long customerId) {
        return customerLedgerRepository.findTopByCustomerIdOrderByTransactionDateDescCreatedAtDescIdDesc(customerId)
                .map(CustomerLedger::getBalance)
                .orElse(BigDecimal.ZERO);
    }

    public CustomerBalanceDto getCustomerBalanceSummary(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));

        BigDecimal currentBalance = getCurrentBalance(customerId);
        BigDecimal outstanding = currentBalance.compareTo(BigDecimal.ZERO) > 0 ? currentBalance : BigDecimal.ZERO;
        BigDecimal creditLimit = customer.getCreditLimit() != null ? customer.getCreditLimit() : BigDecimal.ZERO;
        BigDecimal availableCredit = creditLimit.subtract(outstanding);

        return CustomerBalanceDto.builder()
                .customerId(customer.getId())
                .customerName(customer.getName())
                .creditLimit(creditLimit)
                .creditDays(customer.getCreditDays())
                .outstandingBalance(outstanding)
                .availableCredit(availableCredit.compareTo(BigDecimal.ZERO) > 0 ? availableCredit : BigDecimal.ZERO)
                .build();
    }

    @Transactional
    public CustomerLedger recordDebit(Customer customer, Long invoiceId, BigDecimal amount, String description) {
        BigDecimal currentBalance = getCurrentBalance(customer.getId());
        BigDecimal effectiveBalance = currentBalance.compareTo(BigDecimal.ZERO) > 0 ? currentBalance : BigDecimal.ZERO;
        BigDecimal newBalance = effectiveBalance.add(amount);

        CustomerLedger entry = CustomerLedger.builder()
                .customer(customer)
                .invoiceId(invoiceId)
                .transactionDate(LocalDate.now())
                .transactionType("Debit")
                .debitAmount(amount)
                .creditAmount(BigDecimal.ZERO)
                .balance(newBalance)
                .description(description)
                .createdAt(LocalDateTime.now())
                .build();

        return customerLedgerRepository.save(entry);
    }

    @Transactional
    public CustomerLedger recordCredit(Customer customer, Long paymentId, BigDecimal amount, String description) {
        BigDecimal currentBalance = getCurrentBalance(customer.getId());
        BigDecimal effectiveBalance = currentBalance.compareTo(BigDecimal.ZERO) > 0 ? currentBalance : BigDecimal.ZERO;
        BigDecimal newBalance = effectiveBalance.subtract(amount);
        if (newBalance.compareTo(BigDecimal.ZERO) < 0) {
            newBalance = BigDecimal.ZERO;
        }

        CustomerLedger entry = CustomerLedger.builder()
                .customer(customer)
                .paymentId(paymentId)
                .transactionDate(LocalDate.now())
                .transactionType("Credit")
                .debitAmount(BigDecimal.ZERO)
                .creditAmount(amount)
                .balance(newBalance)
                .description(description)
                .createdAt(LocalDateTime.now())
                .build();

        return customerLedgerRepository.save(entry);
    }

    private LedgerEntryDto toDto(CustomerLedger ledger) {
        return LedgerEntryDto.builder()
                .id(ledger.getId())
                .customerId(ledger.getCustomer() != null ? ledger.getCustomer().getId() : null)
                .customerName(ledger.getCustomer() != null ? ledger.getCustomer().getName() : null)
                .invoiceId(ledger.getInvoiceId())
                .paymentId(ledger.getPaymentId())
                .transactionDate(ledger.getTransactionDate())
                .transactionType(ledger.getTransactionType())
                .debitAmount(ledger.getDebitAmount())
                .creditAmount(ledger.getCreditAmount())
                .balance(ledger.getBalance())
                .description(ledger.getDescription())
                .createdAt(ledger.getCreatedAt())
                .build();
    }
}
