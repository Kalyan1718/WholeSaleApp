package com.harinifoods.wholesale.modules.ledger.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.ledger.dto.CustomerBalanceDto;
import com.harinifoods.wholesale.modules.ledger.dto.LedgerEntryDto;
import com.harinifoods.wholesale.modules.ledger.service.CustomerLedgerService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/ledger")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CustomerLedgerController {

    private final CustomerLedgerService customerLedgerService;

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<LedgerEntryDto>>> getLedgerByCustomer(@PathVariable Long customerId) {
        List<LedgerEntryDto> entries = customerLedgerService.listByCustomer(customerId);
        return ResponseEntity.ok(ApiResponse.success(entries));
    }

    @GetMapping("/customer/{customerId}/balance")
    public ResponseEntity<ApiResponse<CustomerBalanceDto>> getCustomerBalance(@PathVariable Long customerId) {
        CustomerBalanceDto balance = customerLedgerService.getCustomerBalanceSummary(customerId);
        return ResponseEntity.ok(ApiResponse.success(balance));
    }
}
