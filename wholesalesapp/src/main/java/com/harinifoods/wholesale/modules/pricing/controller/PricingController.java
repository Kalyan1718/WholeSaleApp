package com.harinifoods.wholesale.modules.pricing.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.pricing.dto.CustomerProductPriceDto;
import com.harinifoods.wholesale.modules.pricing.dto.CustomerProductPriceRequest;
import com.harinifoods.wholesale.modules.pricing.dto.PriceTierDto;
import com.harinifoods.wholesale.modules.pricing.service.PricingService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/pricing")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Tag(name = "Pricing Engine", description = "Endpoints for volume tiered pricing, price lists, and customer contract rates")
public class PricingController {

    private final PricingService pricingService;

    @GetMapping("/variant/{variantId}/tiers")
    @Operation(summary = "Get volume price tiers", description = "Retrieves quantity-break tiers for a product variant")
    public ResponseEntity<ApiResponse<List<PriceTierDto>>> getPriceTiers(@PathVariable Long variantId) {
        List<PriceTierDto> tiers = pricingService.getPriceTiers(variantId);
        return ResponseEntity.ok(ApiResponse.success(tiers));
    }

    @GetMapping("/variant/{variantId}/calculate")
    @Operation(summary = "Calculate volume price", description = "Calculates unit price for a given quantity")
    public ResponseEntity<ApiResponse<BigDecimal>> calculatePrice(
            @PathVariable Long variantId,
            @RequestParam(defaultValue = "1") BigDecimal quantity) {
        BigDecimal unitPrice = pricingService.calculateUnitPrice(variantId, quantity);
        return ResponseEntity.ok(ApiResponse.success(unitPrice));
    }

    @GetMapping("/customer/{customerId}/variant/{variantId}/calculate")
    @Operation(summary = "Calculate customer specific price", description = "Calculates price for a customer checking custom contract rate first")
    public ResponseEntity<ApiResponse<BigDecimal>> calculatePriceForCustomer(
            @PathVariable Long customerId,
            @PathVariable Long variantId,
            @RequestParam(defaultValue = "1") BigDecimal quantity) {
        BigDecimal unitPrice = pricingService.calculateUnitPriceForCustomer(customerId, variantId, quantity);
        return ResponseEntity.ok(ApiResponse.success(unitPrice));
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get custom pricing contracts", description = "Lists negotiated product rates for a specific customer")
    public ResponseEntity<ApiResponse<List<CustomerProductPriceDto>>> getCustomerPrices(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.success(pricingService.getCustomerPrices(customerId)));
    }

    @PostMapping("/customer-prices")
    @Operation(summary = "Create custom pricing contract", description = "Creates a special negotiated contract rate for a customer")
    public ResponseEntity<ApiResponse<CustomerProductPriceDto>> createCustomerPrice(
            @Valid @RequestBody CustomerProductPriceRequest request) {
        return ResponseEntity.ok(ApiResponse.success(pricingService.createCustomerPrice(request)));
    }
}
