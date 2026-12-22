package com.harinifoods.wholesale.modules.party.customer.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.party.customer.dto.AddToCartRequest;
import com.harinifoods.wholesale.modules.party.customer.dto.CartItemDto;
import com.harinifoods.wholesale.modules.party.customer.dto.CartSummaryDto;
import com.harinifoods.wholesale.modules.party.customer.dto.UpdateCartItemRequest;
import com.harinifoods.wholesale.modules.party.customer.service.CustomerCartService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/customers/{customerId}/cart")
@CrossOrigin(origins = "*")
@Tag(name = "Customer Cart", description = "Endpoints for managing persistent customer carts across sessions")
@RequireRole({RoleType.CUSTOMER, RoleType.ADMIN})
public class CustomerCartController {

    private final CustomerCartService customerCartService;

    public CustomerCartController(CustomerCartService customerCartService) {
        this.customerCartService = customerCartService;
    }

    @GetMapping
    @Operation(summary = "Get customer cart", description = "Retrieves all saved cart items for a customer with live volume tier pricing")
    public ResponseEntity<ApiResponse<CartSummaryDto>> getCart(@PathVariable Long customerId) {
        CartSummaryDto summary = customerCartService.getCart(customerId);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    @PostMapping("/items")
    @Operation(summary = "Add item to cart", description = "Adds a product variant with specified quantity to the customer's cart")
    public ResponseEntity<ApiResponse<CartItemDto>> addToCart(
            @PathVariable Long customerId,
            @Valid @RequestBody AddToCartRequest request) {
        CartItemDto item = customerCartService.addToCart(customerId, request);
        return ResponseEntity.ok(ApiResponse.ok(item));
    }

    @PutMapping("/items/{variantId}")
    @Operation(summary = "Update cart item quantity", description = "Updates quantity of a variant in cart, or deletes if quantity <= 0")
    public ResponseEntity<ApiResponse<CartItemDto>> updateCartItem(
            @PathVariable Long customerId,
            @PathVariable Long variantId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        CartItemDto item = customerCartService.updateCartItem(customerId, variantId, request.getQuantity());
        return ResponseEntity.ok(ApiResponse.ok(item));
    }

    @DeleteMapping("/items/{variantId}")
    @Operation(summary = "Remove item from cart", description = "Removes a specific product variant from customer's cart")
    public ResponseEntity<ApiResponse<String>> removeCartItem(
            @PathVariable Long customerId,
            @PathVariable Long variantId) {
        customerCartService.removeCartItem(customerId, variantId);
        return ResponseEntity.ok(ApiResponse.ok("Item removed from cart"));
    }

    @DeleteMapping
    @Operation(summary = "Clear customer cart", description = "Removes all items from the customer's cart")
    public ResponseEntity<ApiResponse<String>> clearCart(@PathVariable Long customerId) {
        customerCartService.clearCart(customerId);
        return ResponseEntity.ok(ApiResponse.ok("Customer cart cleared successfully"));
    }

}
