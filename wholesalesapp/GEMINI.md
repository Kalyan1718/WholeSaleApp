# WholeSaleApp Backend (`wholesalesapp`) — Rules & Invariants

## Tech Stack & Runtime
- **Language:** Java 25 (use modern stable Java features like records, pattern matching, text blocks, switch expressions — **NEVER use preview or incubator features**).
- **Framework:** Spring Boot 4.1.1 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `spring-boot-starter-aop`), Lombok, Springdoc OpenAPI 2.5, Apache POI 5.4, MySQL (`mysql-connector-j`).
- **Base Package:** `com.harinifoods.wholesale`
- **Build Tool:** Maven Wrapper (`.\mvnw.cmd` on Windows, `./mvnw` on Linux/macOS).

## Modular Architecture
```text
src/main/java/com/harinifoods/wholesale/
├── common/          # @RequireRole, RoleAuthorizationAspect, ApiResponse, PageResponse, GlobalExceptionHandler, Config, Health
└── modules/
    ├── catalog/     # Category, Product, ProductVariant, ProductImage, Brand, Unit, Excel import
    ├── delivery/    # DeliveryPartner, delivery onboarding & schema initializer
    ├── inventory/   # Inventory, ProductBatch, StockTransaction, Warehouse
    ├── ledger/      # CustomerLedger, Payment
    ├── organization/# Organization, Branch, User, Role, UserRole
    ├── party/       # customer/ (Customer, Address, Cart, Group) & supplier/ (Supplier, SupplierProduct)
    ├── pricing/     # PriceList, ProductPrice, CustomerProductPrice
    ├── procurement/ # PurchaseOrder, GoodsReceipt
    └── sales/       # SalesOrder, SalesInvoice, DeliveryOrder
```

## Strict Layering & Modular Rules (Always-On)
1. **Layer Boundaries:** `Controller -> Service -> Repository / Helper / Util / Config`.
   - Controllers **must never** inject or call Repositories directly.
   - Controllers **must never** return JPA `@Entity` objects; always map to DTOs wrapped in `ApiResponse<T>` (or `PageResponse<T>` inside `ApiResponse`).
   - Keep business logic inside Services (or focused domain Helpers/Utils), never in Controllers or Entities.
2. **SOLID & DRY:** Keep services focused per domain aggregate, extract shared pure logic into stateless helpers/utils, avoid copy-pasted query or validation logic.
3. **Authorization:** Protect role-restricted endpoints with `@RequireRole({...})` (enforced via `RoleAuthorizationAspect` reading `X-User-Role` / `X-Role`).
4. **Validation & Errors:** Use Jakarta Bean Validation (`@Valid`, `@NotNull`, `@Positive`, etc.) on request DTOs and throw domain exceptions handled by `GlobalExceptionHandler` (`BadRequestException`, `ResourceNotFoundException`, `InsufficientStockException`, `InvalidCredentialsException`, `UnauthorizedAccessException`).
5. **Memory Awareness:** Production container has 512MB RAM (`-Xmx350m`). Avoid loading unbounded tables into memory; paginate list endpoints and avoid N+1 JPA queries (`@EntityGraph` / `JOIN FETCH` where needed).

## Concurrency & Idempotency Rules (Always-On)
1. **Stateless Beans:** Never store mutable request/user state in Spring singleton beans (`@Service`, `@Controller`, `@Component`).
2. **No Read-Modify-Write Races on Shared Counters:** For inventory stock deductions, credit-limit usage, or status transitions, prefer **Atomic Conditional SQL `UPDATE`s** (e.g., `UPDATE Inventory i SET i.availableQty = i.availableQty - :qty WHERE i.variantId = :variantId AND i.availableQty >= :qty` and check `updatedRows == 1`) rather than JPA `@Version` or `PESSIMISTIC_WRITE` unless explicitly required by a spec.
3. **Idempotency for Create/Payment/Order Mutations:** Guard order placement, payment recording, and critical creates against duplicate submissions using database `UNIQUE` constraints / idempotency keys and clean `DataIntegrityViolationException` handling.
4. **Transaction Discipline:** Keep `@Transactional` boundaries as short as possible; never perform external HTTP calls or heavy file I/O inside an open DB transaction. Use `@Transactional(readOnly = true)` for read-only service queries.

## Deterministic Verification Gate Commands
Run inside `wholesalesapp/`:
- **Compile check:** `.\mvnw.cmd test-compile`
- **Full test gate:** `.\mvnw.cmd test`

## Related Playbook
For step-by-step backend feature/fix workflows, test patterns, and review checklists, read `.agents/skills/hmart-agent-loop/references/backend-playbook.md`.
