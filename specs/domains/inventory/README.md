# Domain KT: Inventory (`inventory`)

> **Source of Truth:** `wholesalesapp/src/main/java/com/harinifoods/wholesale/modules/inventory/**`

## Entities
- `Warehouse`
- `Inventory` (stock quantity per variant/warehouse)
- `ProductBatch` (batch & expiry tracking)
- `StockTransaction` (audit trail of stock movements)

## Controller, Service & DTOs
- `InventoryController` -> `InventoryService`
- **DTOs:** `InventoryDto`, `InventoryUpdateRequest`, `ProductBatchDto`, `ProductBatchCreateRequest`, `StockTransactionDto`.
- **Repositories:** `WarehouseRepository`, `InventoryRepository`, `ProductBatchRepository`, `StockTransactionRepository`.

## Concurrency Invariant
- Stock deductions and adjustments must avoid read-modify-write race conditions; prefer **Atomic Conditional SQL `UPDATE`** queries (`WHERE available_qty >= :qty`) and check the returned `updatedRows` count.
