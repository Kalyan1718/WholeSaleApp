package com.harinifoods.wholesale.modules.procurement.controller;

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
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderCreateRequest;
import com.harinifoods.wholesale.modules.procurement.dto.PurchaseOrderDto;
import com.harinifoods.wholesale.modules.procurement.service.PurchaseOrderService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/procurement/orders")
@CrossOrigin(origins = "*")
@Tag(name = "Procurement - Purchase Orders", description = "Endpoints for creating and managing supplier purchase orders")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    public PurchaseOrderController(PurchaseOrderService purchaseOrderService) {
        this.purchaseOrderService = purchaseOrderService;
    }

    @PostMapping
    @Operation(summary = "Create Purchase Order", description = "Raises a purchase order for food raw materials/goods with a supplier")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> createPurchaseOrder(@Valid @RequestBody PurchaseOrderCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(purchaseOrderService.createPurchaseOrder(request)));
    }

    @GetMapping
    @Operation(summary = "List all Purchase Orders", description = "Retrieves all purchase orders with order items and supplier info")
    public ResponseEntity<ApiResponse<List<PurchaseOrderDto>>> getAllPurchaseOrders() {
        return ResponseEntity.ok(ApiResponse.ok(purchaseOrderService.getAllPurchaseOrders()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Purchase Order by ID", description = "Retrieves detailed purchase order information including items")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> getPurchaseOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(purchaseOrderService.getPurchaseOrderById(id)));
    }

    @GetMapping("/supplier/{supplierId}")
    @Operation(summary = "Get Purchase Orders by Supplier", description = "Lists purchase orders placed with a specific supplier")
    public ResponseEntity<ApiResponse<List<PurchaseOrderDto>>> getPurchaseOrdersBySupplier(@PathVariable Long supplierId) {
        return ResponseEntity.ok(ApiResponse.ok(purchaseOrderService.getPurchaseOrdersBySupplier(supplierId)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update Purchase Order Status", description = "Transitions PO status (e.g. Confirmed, Received, Cancelled)")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(ApiResponse.ok(purchaseOrderService.updateStatus(id, status)));
    }
}
