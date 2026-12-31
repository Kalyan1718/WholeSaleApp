# Submodule KT: Catalog Excel Import

> **Source of Truth:** `wholesalesapp/.../modules/catalog/service/ProductExcelImportService.java`, `ProductController.java`, `ProductImportResultDto.java`

## Overview
- Uses **Apache POI (`poi-ooxml` 5.4.0)** to parse wholesale price-list `.xlsx` files (reference sample in repo root: `Harini_Foods_Price_List.xlsx`).
- Exposed through `ProductController` and returns `ProductImportResultDto` summarizing imported/updated/skipped rows.
- **Memory Guardrail:** Production container runs with `-Xmx350m`; keep workbook parsing memory-efficient and close `Workbook` / streams with try-with-resources.
