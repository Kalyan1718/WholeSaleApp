package com.harinifoods.wholesale.modules.party.customer.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerCreateRequest;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerDto;
import com.harinifoods.wholesale.modules.party.customer.dto.CustomerLoginRequest;
import com.harinifoods.wholesale.modules.party.customer.service.CustomerService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/customers")
@CrossOrigin(origins = "*")
@Tag(name = "Customer Management", description = "Endpoints for managing B2B customers, credit terms, and addresses")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    @RequireRole({RoleType.CUSTOMER, RoleType.ADMIN})
    @Operation(summary = "Get all customers", description = "Retrieves a list of all registered wholesale customers")
    public ResponseEntity<ApiResponse<List<CustomerDto>>> getAllCustomers() {
        return ResponseEntity.ok(ApiResponse.ok(customerService.getAllCustomers()));
    }

    @GetMapping("/{id}")
    @RequireRole({RoleType.CUSTOMER, RoleType.ADMIN})
    @Operation(summary = "Get customer by ID", description = "Retrieves customer profile including credit terms and address")
    public ResponseEntity<ApiResponse<CustomerDto>> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(customerService.getCustomerById(id)));
    }

    @PostMapping(value = "/login", consumes = "application/json")
    @Operation(summary = "Customer Login (JSON)", description = "Validates customer by registered mobile number in JSON body")
    public ResponseEntity<ApiResponse<CustomerDto>> loginJson(@RequestBody CustomerLoginRequest request) {
        String mobile = (request != null) ? request.getMobile() : null;
        CustomerDto customer = customerService.login(mobile);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", customer));
    }

    @PostMapping(value = "/login", consumes = "!application/json")
    @Operation(summary = "Customer Login (Params/Form)", description = "Validates customer by registered mobile number passed as parameter or form")
    public ResponseEntity<ApiResponse<CustomerDto>> loginParams(@RequestParam(name = "mobile", required = false) String mobile) {
        CustomerDto customer = customerService.login(mobile);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", customer));
    }

    @PostMapping
    @Operation(summary = "Create / Onboard customer", description = "Onboards a new wholesale customer with initial address and credit limits")
    public ResponseEntity<ApiResponse<CustomerDto>> createCustomer(@Valid @RequestBody CustomerCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(customerService.createCustomer(request)));
    }

    @PutMapping("/{id}")
    @RequireRole({RoleType.CUSTOMER, RoleType.ADMIN})
    @Operation(summary = "Update customer details", description = "Updates profile or credit terms for an existing customer")
    public ResponseEntity<ApiResponse<CustomerDto>> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(customerService.updateCustomer(id, request)));
    }
}
