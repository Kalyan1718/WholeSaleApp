# Submodule KT: Sales Orders (`sales/orders`)

> **Source of Truth:** `wholesalesapp/.../modules/sales/controller/SalesOrderController.java`, `SalesOrderService.java`, `SalesOrder.java`, `SalesOrderItem.java`, `frontend/src/pages/CheckoutPage.jsx`, `CustomerOrdersPage.jsx`

## Backend
- **Entities:** `SalesOrder`, `SalesOrderItem`.
- **Controller & Service:** `SalesOrderController` -> `SalesOrderService` (`SalesOrderDto`, `SalesOrderItemDto`, `SalesOrderCreateRequest`).
- **Concurrency & Idempotency Invariants:** Guard order creation against duplicate submissions (idempotency / unique constraints) and concurrent stock/credit deductions.

## Frontend
- `CheckoutPage.jsx`, `CustomerOrdersPage.jsx`, `frontend/src/modules/checkout/components/`.
