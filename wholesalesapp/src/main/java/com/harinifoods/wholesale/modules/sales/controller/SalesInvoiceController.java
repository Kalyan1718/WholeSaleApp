package com.harinifoods.wholesale.modules.sales.controller;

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
import com.harinifoods.wholesale.modules.sales.dto.SalesInvoiceCreateRequest;
import com.harinifoods.wholesale.modules.sales.dto.SalesInvoiceDto;
import com.harinifoods.wholesale.modules.sales.service.SalesInvoiceService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/sales/invoices")
@CrossOrigin(origins = "*")
@Tag(name = "Sales Invoicing", description = "Endpoints for generating and managing tax invoices for confirmed sales orders")
public class SalesInvoiceController {

    private final SalesInvoiceService salesInvoiceService;

    public SalesInvoiceController(SalesInvoiceService salesInvoiceService) {
        this.salesInvoiceService = salesInvoiceService;
    }

    @GetMapping
    @Operation(summary = "List all sales invoices", description = "Retrieves all tax invoices with itemized totals")
    public ResponseEntity<ApiResponse<List<SalesInvoiceDto>>> getAllInvoices() {
        return ResponseEntity.ok(ApiResponse.ok(salesInvoiceService.getAllInvoices()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get invoice by ID", description = "Retrieves an invoice with itemized line totals and tax breakdowns")
    public ResponseEntity<ApiResponse<SalesInvoiceDto>> getInvoiceById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(salesInvoiceService.getInvoiceById(id)));
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get invoices by customer", description = "Retrieves all invoices issued to a specific customer")
    public ResponseEntity<ApiResponse<List<SalesInvoiceDto>>> getInvoicesByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok(salesInvoiceService.getInvoicesByCustomer(customerId)));
    }

    @PostMapping
    @Operation(summary = "Generate invoice from sales order", description = "Creates a GST-compliant tax invoice for a sales order")
    public ResponseEntity<ApiResponse<SalesInvoiceDto>> createInvoice(@Valid @RequestBody SalesInvoiceCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(salesInvoiceService.createInvoice(request)));
    }
}
