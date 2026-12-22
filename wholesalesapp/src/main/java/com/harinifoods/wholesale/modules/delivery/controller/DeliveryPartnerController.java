package com.harinifoods.wholesale.modules.delivery.controller;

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

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryOrderActionRequest;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryPartnerCreateRequest;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryPartnerDto;
import com.harinifoods.wholesale.modules.delivery.dto.DeliveryPartnerLoginRequest;
import com.harinifoods.wholesale.modules.delivery.service.DeliveryPartnerService;
import com.harinifoods.wholesale.modules.sales.dto.SalesOrderDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/delivery-partners")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Tag(name = "Delivery Partner Management", description = "Endpoints for delivery partner onboarding, login, and order fulfillment")
public class DeliveryPartnerController {

    private final DeliveryPartnerService deliveryPartnerService;

    @GetMapping
    @RequireRole({RoleType.ADMIN})
    @Operation(summary = "Get all delivery partners", description = "Retrieves all registered delivery partners")
    public ResponseEntity<ApiResponse<List<DeliveryPartnerDto>>> listAll() {
        return ResponseEntity.ok(ApiResponse.ok(deliveryPartnerService.listAll()));
    }

    @GetMapping("/{id}")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Get delivery partner by ID")
    public ResponseEntity<ApiResponse<DeliveryPartnerDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(deliveryPartnerService.getById(id)));
    }

    @PostMapping
    @Operation(summary = "Register / Onboard delivery partner", description = "Creates a new delivery partner (self sign-up or admin onboarding)")
    public ResponseEntity<ApiResponse<DeliveryPartnerDto>> register(
            @Valid @RequestBody DeliveryPartnerCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Delivery partner registered successfully",
                deliveryPartnerService.register(request)));
    }

    @PostMapping(value = "/login", consumes = "application/json")
    @Operation(summary = "Delivery Partner Login (JSON)")
    public ResponseEntity<ApiResponse<DeliveryPartnerDto>> loginJson(
            @RequestBody DeliveryPartnerLoginRequest request) {
        String mobile = request != null ? request.getMobile() : null;
        String password = request != null ? request.getPassword() : null;
        return ResponseEntity.ok(ApiResponse.ok("Login successful",
                deliveryPartnerService.login(mobile, password)));
    }

    @PostMapping(value = "/login", consumes = "!application/json")
    @Operation(summary = "Delivery Partner Login (Params/Form)")
    public ResponseEntity<ApiResponse<DeliveryPartnerDto>> loginParams(
            @RequestParam(name = "mobile", required = false) String mobile,
            @RequestParam(name = "password", required = false) String password) {
        return ResponseEntity.ok(ApiResponse.ok("Login successful",
                deliveryPartnerService.login(mobile, password)));
    }

    @GetMapping("/{id}/orders")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Get orders assigned to delivery partner", description = "Supports optional filtering by order status or assignment status")
    public ResponseEntity<ApiResponse<List<SalesOrderDto>>> getAssignedOrders(
            @PathVariable Long id,
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "assignmentStatus", required = false) String assignmentStatus) {
        return ResponseEntity.ok(ApiResponse.success(
                deliveryPartnerService.getAssignedOrders(id, status, assignmentStatus)));
    }

    @GetMapping("/{id}/orders/delivered")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Get delivered orders for delivery partner")
    public ResponseEntity<ApiResponse<List<SalesOrderDto>>> getDeliveredOrders(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(deliveryPartnerService.getDeliveredOrders(id)));
    }

    @PatchMapping("/{id}/orders/{orderId}/accept")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Accept an assigned order")
    public ResponseEntity<ApiResponse<SalesOrderDto>> acceptOrder(
            @PathVariable Long id,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.ok("Order accepted",
                deliveryPartnerService.acceptOrder(id, orderId)));
    }

    @PatchMapping("/{id}/orders/{orderId}/reject")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Reject an assigned order")
    public ResponseEntity<ApiResponse<SalesOrderDto>> rejectOrder(
            @PathVariable Long id,
            @PathVariable Long orderId,
            @RequestBody(required = false) DeliveryOrderActionRequest request) {
        String reason = request != null ? request.getReason() : null;
        return ResponseEntity.ok(ApiResponse.ok("Order rejected",
                deliveryPartnerService.rejectOrder(id, orderId, reason)));
    }

    @PatchMapping("/{id}/orders/{orderId}/status")
    @RequireRole({RoleType.DELIVERY_PARTNER, RoleType.ADMIN})
    @Operation(summary = "Update order delivery status (syncs to customer and admin)")
    public ResponseEntity<ApiResponse<SalesOrderDto>> updateOrderStatus(
            @PathVariable Long id,
            @PathVariable Long orderId,
            @RequestBody DeliveryOrderActionRequest request) {
        String status = request != null ? request.getStatus() : null;
        return ResponseEntity.ok(ApiResponse.ok("Order status updated",
                deliveryPartnerService.updateOrderStatus(id, orderId, status)));
    }
}
