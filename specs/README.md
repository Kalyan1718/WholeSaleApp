# WholeSaleApp — Spec-Driven Development (`specs/`)

This directory is the living specification hub for **WholeSaleApp (Harini Foods / H-Mart B2B)**.

## Structure
- **`specs/domains/<module>/`** — Living Knowledge Transfer (KT) docs organized 1-to-1 by module (and submodule where distinct).
  - **Code is always the source of truth.**
  - Used by `planner` to load only the relevant module KT before planning a feature or fix.
  - Updated **only** by `reconcile-specs` after session sign-off (or on demand), strictly grounded in `git diff` and real source files.
- **`specs/sessions/`** — Per-task/session specs created before implementation (using [`TEMPLATE.md`](./sessions/TEMPLATE.md)).

## Domain Index
| Module / Submodule | KT Doc |
|---|---|
| Platform — Backend Common | [`domains/platform/backend-common.md`](./domains/platform/backend-common.md) |
| Platform — Frontend Shell & API | [`domains/platform/frontend-shell.md`](./domains/platform/frontend-shell.md) |
| Organization & Users | [`domains/organization/README.md`](./domains/organization/README.md) |
| Catalog | [`domains/catalog/README.md`](./domains/catalog/README.md) |
| Catalog — Excel Import | [`domains/catalog/excel-import.md`](./domains/catalog/excel-import.md) |
| Pricing | [`domains/pricing/README.md`](./domains/pricing/README.md) |
| Inventory | [`domains/inventory/README.md`](./domains/inventory/README.md) |
| Procurement | [`domains/procurement/README.md`](./domains/procurement/README.md) |
| Party — Customer, Cart & Wishlist | [`domains/party/customer.md`](./domains/party/customer.md) |
| Party — Supplier | [`domains/party/supplier.md`](./domains/party/supplier.md) |
| Sales — Orders | [`domains/sales/orders.md`](./domains/sales/orders.md) |
| Sales — Invoices | [`domains/sales/invoices.md`](./domains/sales/invoices.md) |
| Sales — Delivery Orders | [`domains/sales/delivery-orders.md`](./domains/sales/delivery-orders.md) |
| Delivery Partners | [`domains/delivery/README.md`](./domains/delivery/README.md) |
| Ledger & Payments | [`domains/ledger/README.md`](./domains/ledger/README.md) |
