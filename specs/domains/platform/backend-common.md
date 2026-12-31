# Platform KT: Backend Common (`common/`)

> **Source of Truth:** `wholesalesapp/src/main/java/com/harinifoods/wholesale/common/**`, `wholesalesapp/src/main/resources/application*.yml`

## 1. Standard Response Wrappers
- `ApiResponse<T>` — Standard envelope (`success`, `message`, `data`, `timestamp`) with helpers `ok(...)`, `success(...)`, `error(...)`.
- `PageResponse<T>` — Standard pagination wrapper returned inside `ApiResponse`.

## 2. Role-Based Access Control (RBAC)
- `@RequireRole` (`common/annotation/RequireRole.java`) + `RoleAuthorizationAspect` (`@Order(1)`, `common/aspect/RoleAuthorizationAspect.java`).
- Resolves caller role from HTTP headers in priority order: `X-User-Role` -> `X-Role` -> `Role`.
- Normalizes `ROLE_` prefix and supports comma-separated roles. `ADMIN` / `ADMINISTRATOR` bypasses role restrictions.
- Roles defined in `RoleType.java`.

## 3. Global Exception Handling
- `GlobalExceptionHandler` maps domain exceptions to structured `ApiResponse.error(...)` responses:
  - `BadRequestException`
  - `ResourceNotFoundException`
  - `InsufficientStockException`
  - `InvalidCredentialsException`
  - `UnauthorizedAccessException`

## 4. Config, Health & Ops
- `CorsConfig`, `OpenApiConfig` (Swagger UI `/swagger-ui.html`, OpenAPI JSON `/v3/api-docs`).
- `HealthController` (`/api/health`), `RootController`, `RenderKeepAliveScheduler` (`render.keep-alive.enabled`).
- One-time runners: `OneTimeCategorySeedRunner`, `OneTimeDataCleanupRunner`.
