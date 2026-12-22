package com.harinifoods.wholesale.modules.catalog.controller;

import java.io.IOException;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.dto.ApiResponse;
import com.harinifoods.wholesale.common.dto.PageResponse;
import com.harinifoods.wholesale.common.security.RoleType;
import com.harinifoods.wholesale.modules.catalog.dto.ProductCreateRequest;
import com.harinifoods.wholesale.modules.catalog.dto.ProductImportResultDto;
import com.harinifoods.wholesale.modules.catalog.dto.ProductSummaryDto;
import com.harinifoods.wholesale.modules.catalog.service.ProductExcelImportService;
import com.harinifoods.wholesale.modules.catalog.service.ProductService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;
    private final ProductExcelImportService productExcelImportService;

    public ProductController(ProductService productService, ProductExcelImportService productExcelImportService) {
        this.productService = productService;
        this.productExcelImportService = productExcelImportService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductSummaryDto>>> searchProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = "desc".equalsIgnoreCase(direction) ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        PageResponse<ProductSummaryDto> response = productService.searchProducts(categoryId, brandId, keyword, pageable);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductSummaryDto>> getProductById(@PathVariable Long id) {
        ProductSummaryDto product = productService.getProductById(id);
        return ResponseEntity.ok(ApiResponse.ok(product));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductSummaryDto>> createProduct(
            @Valid @RequestBody ProductCreateRequest request) {
        ProductSummaryDto created = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product created successfully", created));
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @RequireRole({RoleType.ADMIN})
    public ResponseEntity<ApiResponse<ProductImportResultDto>> importProductsFromExcel(
            @RequestParam("file") MultipartFile file) {
        ProductImportResultDto result = productExcelImportService.importFromExcel(file);
        return ResponseEntity.ok(ApiResponse.ok("Excel import completed", result));
    }

    @GetMapping("/import/template")
    public ResponseEntity<byte[]> downloadPriceListExcel() throws IOException {
        byte[] bytes = ProductExcelImportService.buildOfficialPriceListExcelBytes();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"Harini_Foods_Price_List.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }
}
