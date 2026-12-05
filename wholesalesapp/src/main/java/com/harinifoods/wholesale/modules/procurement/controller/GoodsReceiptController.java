package com.harinifoods.wholesale.modules.procurement.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptCreateRequest;
import com.harinifoods.wholesale.modules.procurement.dto.GoodsReceiptDto;
import com.harinifoods.wholesale.modules.procurement.service.GoodsReceiptService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/procurement/receipts")
@CrossOrigin(origins = "*")
@Tag(name = "Procurement - Goods Receipts (GRN)", description = "Endpoints for inwarding stock into warehouse inventory via Goods Receipt Notes")
public class GoodsReceiptController {

    private final GoodsReceiptService goodsReceiptService;

    public GoodsReceiptController(GoodsReceiptService goodsReceiptService) {
        this.goodsReceiptService = goodsReceiptService;
    }

    @PostMapping
    @Operation(summary = "Receive Goods (GRN)", description = "Records received items against a Purchase Order and automatically inwards inventory stock")
    public ResponseEntity<ApiResponse<GoodsReceiptDto>> createGoodsReceipt(@Valid @RequestBody GoodsReceiptCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(goodsReceiptService.createGoodsReceipt(request)));
    }

    @GetMapping
    @Operation(summary = "List all Goods Receipts", description = "Retrieves all GRN records with received item details")
    public ResponseEntity<ApiResponse<List<GoodsReceiptDto>>> getAllGoodsReceipts() {
        return ResponseEntity.ok(ApiResponse.ok(goodsReceiptService.getAllGoodsReceipts()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Goods Receipt by ID", description = "Retrieves a single GRN record by ID")
    public ResponseEntity<ApiResponse<GoodsReceiptDto>> getGoodsReceiptById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(goodsReceiptService.getGoodsReceiptById(id)));
    }

    @GetMapping("/po/{purchaseOrderId}")
    @Operation(summary = "Get Goods Receipts for PO", description = "Lists all Goods Receipts generated against a specific Purchase Order")
    public ResponseEntity<ApiResponse<List<GoodsReceiptDto>>> getGoodsReceiptsByPurchaseOrder(@PathVariable Long purchaseOrderId) {
        return ResponseEntity.ok(ApiResponse.ok(goodsReceiptService.getGoodsReceiptsByPurchaseOrder(purchaseOrderId)));
    }
}
