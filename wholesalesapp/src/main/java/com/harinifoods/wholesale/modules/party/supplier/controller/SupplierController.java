package com.harinifoods.wholesale.modules.party.supplier.controller;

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
import com.harinifoods.wholesale.modules.party.supplier.dto.SupplierCreateRequest;
import com.harinifoods.wholesale.modules.party.supplier.dto.SupplierDto;
import com.harinifoods.wholesale.modules.party.supplier.dto.SupplierLoginRequest;
import com.harinifoods.wholesale.modules.party.supplier.service.SupplierService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/suppliers")
@CrossOrigin(origins = "*")
@Tag(name = "Supplier Management", description = "Endpoints for managing food manufacturers, mills, and wholesale suppliers")
public class SupplierController {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @GetMapping
    @RequireRole({RoleType.SUPPLIER, RoleType.ADMIN})
    @Operation(summary = "Get all suppliers", description = "Retrieves a list of all registered wholesale suppliers and manufacturers")
    public ResponseEntity<ApiResponse<List<SupplierDto>>> getAllSuppliers() {
        return ResponseEntity.ok(ApiResponse.ok(supplierService.getAllSuppliers()));
    }

    @GetMapping("/{id}")
    @RequireRole({RoleType.SUPPLIER, RoleType.ADMIN})
    @Operation(summary = "Get supplier by ID", description = "Retrieves supplier profile including contact person, tax IDs, and address")
    public ResponseEntity<ApiResponse<SupplierDto>> getSupplierById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(supplierService.getSupplierById(id)));
    }

    @PostMapping(value = "/login", consumes = "application/json")
    @Operation(summary = "Supplier Login (JSON)", description = "Validates supplier by registered mobile number in JSON body")
    public ResponseEntity<ApiResponse<SupplierDto>> loginJson(@RequestBody SupplierLoginRequest request) {
        String mobile = (request != null) ? request.getMobile() : null;
        SupplierDto supplier = supplierService.login(mobile);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", supplier));
    }

    @PostMapping(value = "/login", consumes = "!application/json")
    @Operation(summary = "Supplier Login (Params/Form)", description = "Validates supplier by registered mobile number passed as parameter or form")
    public ResponseEntity<ApiResponse<SupplierDto>> loginParams(@RequestParam(name = "mobile", required = false) String mobile) {
        SupplierDto supplier = supplierService.login(mobile);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", supplier));
    }

    @PostMapping
    @Operation(summary = "Create / Onboard supplier", description = "Onboards a new food manufacturer or primary wholesale supplier")
    public ResponseEntity<ApiResponse<SupplierDto>> createSupplier(@Valid @RequestBody SupplierCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(supplierService.createSupplier(request)));
    }

    @PutMapping("/{id}")
    @RequireRole({RoleType.SUPPLIER, RoleType.ADMIN})
    @Operation(summary = "Update supplier details", description = "Updates profile or contact information for an existing supplier")
    public ResponseEntity<ApiResponse<SupplierDto>> updateSupplier(@PathVariable Long id, @Valid @RequestBody SupplierCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(supplierService.updateSupplier(id, request)));
    }
}
