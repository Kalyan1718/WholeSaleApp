package com.harinifoods.wholesale.modules.sales.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.sales.dto.DeliveryOrderCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.DeliveryOrderDto;
import com.harinifoods.wholesale.modules.sales.service.DeliveryOrderService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/sales/deliveries")
@CrossOrigin(origins = "*")
@Tag(name = "Delivery & Logistics", description = "Endpoints for managing warehouse dispatch orders, challans, and delivery tracking")
public class DeliveryOrderController {

    private final DeliveryOrderService deliveryOrderService;

    public DeliveryOrderController(DeliveryOrderService deliveryOrderService) {
        this.deliveryOrderService = deliveryOrderService;
    }

    @GetMapping
    @Operation(summary = "List all delivery orders", description = "Retrieves all dispatch and delivery orders")
    public ResponseEntity<ApiResponse<List<DeliveryOrderDto>>> getAllDeliveries() {
        return ResponseEntity.ok(ApiResponse.ok(deliveryOrderService.getAllDeliveries()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get delivery order by ID", description = "Retrieves delivery challan details by ID")
    public ResponseEntity<ApiResponse<DeliveryOrderDto>> getDeliveryById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryOrderService.getDeliveryById(id)));
    }

    @GetMapping("/order/{salesOrderId}")
    @Operation(summary = "Get deliveries by sales order", description = "Lists delivery dispatches for a given sales order")
    public ResponseEntity<ApiResponse<List<DeliveryOrderDto>>> getDeliveriesBySalesOrder(@PathVariable Long salesOrderId) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryOrderService.getDeliveriesBySalesOrder(salesOrderId)));
    }

    @PostMapping
    @Operation(summary = "Create delivery dispatch", description = "Generates a delivery dispatch challan for an order")
    public ResponseEntity<ApiResponse<DeliveryOrderDto>> createDelivery(@Valid @RequestBody DeliveryOrderCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryOrderService.createDelivery(request)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update delivery status", description = "Updates delivery status (e.g. Dispatched, Delivered, Returned)")
    public ResponseEntity<ApiResponse<DeliveryOrderDto>> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryOrderService.updateStatus(id, status)));
    }
}
