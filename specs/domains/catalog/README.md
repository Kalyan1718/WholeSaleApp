# Domain KT: Catalog (`catalog`)

> **Source of Truth:** `wholesalesapp/.../modules/catalog/**`, `frontend/src/modules/catalog/**`, `frontend/src/modules/home/**`, `frontend/src/modules/admin/**`

## Backend (`modules/catalog/`)
- **Entities:** `Category`, `Brand`, `Unit`, `Product`, `ProductVariant`, `ProductImage`.
- **Controllers:**
  - `CategoryController` -> `CategoryService` (`CategoryDto`, `CategoryTreeDto`, `CategoryCreateRequest`).
  - `ProductController` -> `ProductService` (`ProductSummaryDto`, `ProductVariantDto`, `ProductCreateRequest`).
- **Repositories:** `CategoryRepository`, `BrandRepository`, `UnitRepository`, `ProductRepository`, `ProductVariantRepository`, `ProductImageRepository`.
- **Product & Category Images (Current State):** Static assets currently live under `frontend/public/images/` and `frontend/public/images/products/`.

## Frontend
- **Pages:** `HomePage.jsx`, `CategoryCatalogPage.jsx`, `AdminDashboardPage.jsx`.
- **Modules:** `modules/catalog/components/` (`TierPriceModal`), `modules/catalog/utils/groupProducts.js` (`groupProductVariants`), `modules/home/components/`, `modules/admin/components/`.

## Submodules
- [excel-import.md](./excel-import.md) — Bulk `.xlsx` wholesale price list import.
