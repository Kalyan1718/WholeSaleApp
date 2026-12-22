package com.harinifoods.wholesale.modules.sales.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderDto;
import com.harinifoods.wholesale.modules.sales.service.SalesOrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/sales/orders")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SalesOrderDto>>> listAll() {
        List<SalesOrderDto> list = salesOrderService.listAll();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SalesOrderDto>> getById(@PathVariable Long id) {
        SalesOrderDto dto = salesOrderService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<SalesOrderDto>>> listByCustomer(@PathVariable Long customerId) {
        List<SalesOrderDto> list = salesOrderService.listByCustomer(customerId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SalesOrderDto>> createOrder(@Valid @RequestBody SalesOrderCreateRequest request) {
        SalesOrderDto created = salesOrderService.createOrder(request);
        return ResponseEntity.ok(ApiResponse.success(created));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<SalesOrderDto>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "Confirmed");
        SalesOrderDto updated = salesOrderService.updateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    @PatchMapping("/{id}/assign-delivery")
    public ResponseEntity<ApiResponse<SalesOrderDto>> assignDeliveryPartner(
            @PathVariable Long id,
            @RequestBody Map<String, Long> body) {
        Long deliveryPartnerId = body != null ? body.get("deliveryPartnerId") : null;
        SalesOrderDto updated = salesOrderService.assignDeliveryPartner(id, deliveryPartnerId);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }
}
