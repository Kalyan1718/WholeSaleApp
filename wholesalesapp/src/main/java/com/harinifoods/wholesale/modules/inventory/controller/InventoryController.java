package com.harinifoods.wholesale.modules.inventory.controller;

import java.util.List;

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
import com.harinifoods.wholesale.modules.inventory.dto.InventoryDto;
import com.harinifoods.wholesale.modules.inventory.dto.InventoryUpdateRequest;
import com.harinifoods.wholesale.modules.inventory.dto.ProductBatchCreateRequest;
import com.harinifoods.wholesale.modules.inventory.dto.ProductBatchDto;
import com.harinifoods.wholesale.modules.inventory.dto.StockTransactionDto;
import com.harinifoods.wholesale.modules.inventory.service.InventoryService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/inventory")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Tag(name = "Inventory & Batch Management", description = "Endpoints for stock level adjustments, product lot batches, and stock ledger transactions")
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    @Operation(summary = "List all inventory levels", description = "Retrieves stock levels across all warehouses and products")
    public ResponseEntity<ApiResponse<List<InventoryDto>>> listAll() {
        List<InventoryDto> list = inventoryService.listAll();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get inventory by ID", description = "Retrieves a specific inventory record by ID")
    public ResponseEntity<ApiResponse<InventoryDto>> getById(@PathVariable Long id) {
        InventoryDto dto = inventoryService.getById(id);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping("/warehouse/{warehouseId}/variant/{variantId}")
    @Operation(summary = "Get stock by warehouse and variant", description = "Retrieves stock availability for a variant in a warehouse")
    public ResponseEntity<ApiResponse<InventoryDto>> getByWarehouseAndVariant(
            @PathVariable Long warehouseId, @PathVariable Long variantId) {
        InventoryDto dto = inventoryService.getByWarehouseAndVariant(warehouseId, variantId);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @PatchMapping("/adjust")
    @Operation(summary = "Adjust stock level", description = "Manually adjusts available stock (+/-) and records an audit transaction")
    public ResponseEntity<ApiResponse<InventoryDto>> adjustStock(@Valid @RequestBody InventoryUpdateRequest request) {
        InventoryDto updated = inventoryService.adjustStock(request);
        return ResponseEntity.ok(ApiResponse.success(updated));
    }

    @GetMapping("/batches/variant/{variantId}")
    @Operation(summary = "Get batches for variant", description = "Retrieves manufacturing lot batches and expiry dates for a variant")
    public ResponseEntity<ApiResponse<List<ProductBatchDto>>> getBatchesByVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getBatchesByVariant(variantId)));
    }

    @GetMapping("/batches/warehouse/{warehouseId}")
    @Operation(summary = "Get batches in warehouse", description = "Retrieves batches currently stored in a specific warehouse")
    public ResponseEntity<ApiResponse<List<ProductBatchDto>>> getBatchesByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getBatchesByWarehouse(warehouseId)));
    }

    @PostMapping("/batches")
    @Operation(summary = "Create product batch", description = "Creates a new lot batch with manufacturing and expiry dates")
    public ResponseEntity<ApiResponse<ProductBatchDto>> createBatch(@Valid @RequestBody ProductBatchCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.createBatch(request)));
    }

    @GetMapping("/transactions/warehouse/{warehouseId}")
    @Operation(summary = "Get stock audit transactions", description = "Retrieves chronological stock audit log (IN/OUT) for a warehouse")
    public ResponseEntity<ApiResponse<List<StockTransactionDto>>> getTransactionsByWarehouse(@PathVariable Long warehouseId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getTransactionsByWarehouse(warehouseId)));
    }

    @GetMapping("/transactions/variant/{variantId}")
    @Operation(summary = "Get transactions for variant", description = "Retrieves audit transactions for a specific variant")
    public ResponseEntity<ApiResponse<List<StockTransactionDto>>> getTransactionsByVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.getTransactionsByVariant(variantId)));
    }
}
