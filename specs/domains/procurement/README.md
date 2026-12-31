# Domain KT: Procurement (`procurement`)

> **Source of Truth:** `wholesalesapp/src/main/java/com/harinifoods/wholesale/modules/procurement/**`

## Entities
- `PurchaseOrder`, `PurchaseOrderItem`
- `GoodsReceipt`, `GoodsReceiptItem`

## Controllers & Services
- `PurchaseOrderController` -> `PurchaseOrderService` (`PurchaseOrderDto`, `PurchaseOrderItemDto`, `PurchaseOrderCreateRequest`, `PurchaseOrderItemRequest`).
- `GoodsReceiptController` -> `GoodsReceiptService` (`GoodsReceiptDto`, `GoodsReceiptItemDto`, `GoodsReceiptCreateRequest`, `GoodsReceiptItemRequest`) — receiving goods increments inventory/batches.
