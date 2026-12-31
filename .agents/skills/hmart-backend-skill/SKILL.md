---
name: hmart-backend-skill
description: >-
  Backend implementation, testing, and review playbook for wholesalesapp
  (Java 25, Spring Boot 4.1.1, MySQL). Covers strict modular layering, atomic
  concurrency & idempotency patterns, SOLID/DRY rules, JUnit/Spring Boot testing,
  and backend code/perf/security review checklists.
---

# H-Mart Backend Skill (`hmart-backend-skill`)

Playbook for `backend-implement`, `backend-test`, `backend-review`, `perf-review`, `security-review`, and `plan-review` when working on `wholesalesapp/`.

Always follow `wholesalesapp/GEMINI.md` invariants first.

---

## 1. Feature / Bug-Fix Implementation Procedure (`backend-implement`)

**Write Guardrail:** Only edit `wholesalesapp/src/main/java/**` (and `wholesalesapp/src/main/resources/**` only when explicitly listed in the approved session spec). Never edit `src/test/**`.

### Standard Layer Flow
`Controller -> Service -> Repository / Helper / Util / Config`

1. **Locate Target Module:** Place code inside the matching domain package under `com.harinifoods.wholesale.modules.<domain>/` (`controller/`, `service/`, `repo/`, `model/`, `dto/`, and `helper/` or `util/` if needed). Cross-cutting code belongs in `com.harinifoods.wholesale.common/`.
2. **DTOs & Validation:**
   - Define request/response DTOs (Java 25 `record` or Lombok DTO). Never expose `@Entity` classes from Controllers.
   - Annotate request DTOs with Jakarta Validation (`@NotNull`, `@NotBlank`, `@Positive`, `@Valid`).
3. **Controller Layer:**
   - Map routes under `/api/v1/...`, wrap responses in `ApiResponse.ok(...)` / `PageResponse<T>`, annotate role access with `@RequireRole({...})`, and add clear OpenAPI/Swagger annotations where appropriate.
   - Keep Controllers thin: validate input, delegate to Service, return response. Never inject Repositories into Controllers.
4. **Service & Helper Layer:**
   - Enforce SOLID and DRY: keep services single-responsibility, extract reusable pure logic into stateless helpers/utils, avoid duplicating queries or business rules.
   - Use Java 25 stable features (records, switch expressions, pattern matching, text blocks). **Never use preview or incubator features.**
   - Use `@Transactional(readOnly = true)` for read methods and `@Transactional` for short write transactions. Never do external HTTP calls inside a DB transaction.
5. **Concurrency & Idempotency:**
   - Never hold mutable per-request state in Spring singleton beans.
   - For concurrent stock, balance, or credit-limit updates, use **Atomic Conditional SQL `UPDATE`** queries in Repositories (e.g., `WHERE id = :id AND available_qty >= :qty`) and inspect the returned `int updatedRows` count (`0` -> throw `InsufficientStockException` / `BadRequestException`). Do not add JPA `@Version` or `@Lock(PESSIMISTIC_WRITE)` unless explicitly requested in the approved spec.
   - For order/payment/create endpoints vulnerable to duplicate clicks or retries, enforce DB `UNIQUE` constraints / idempotency keys and handle `DataIntegrityViolationException` cleanly.

---

## 2. Testing Procedure (`backend-test`)

**Write Guardrail:** Only edit `wholesalesapp/src/test/java/**` (and `wholesalesapp/src/test/resources/**`). Never edit `src/main/**`.

1. Mirror the package structure of the class under test.
2. Cover:
   - **Happy path** for every new/modified Service and Controller endpoint.
   - **Validation & error paths** (invalid DTO, `ResourceNotFoundException`, `InsufficientStockException`, `UnauthorizedAccessException`).
   - **Concurrency / idempotency edge cases** (e.g., `deductStock` returning `0` rows updated, duplicate submission handling).
3. Run verification inside `wholesalesapp/`:
   - `.\mvnw.cmd test`
4. Report exact test counts and full stack traces for any failures.

---

## 3. Backend Review Checklist (`backend-review`, `perf-review`, `security-review`)

**Guardrail:** Strictly **Read-Only** (`EnableWriteTools: false`). Classify every issue as `P0` (Critical), `P1` (High), `P2` (Medium), or `P3` (Low). Only `P0`/`P1` block the gate.

### Code & Architecture (`backend-review`)
- [ ] Strict layering obeyed (`Controller -> Service -> Repo/Helper`; no Repository in Controller; no `@Entity` returned).
- [ ] SOLID/DRY followed; modular placement matches `modules/<domain>/`.
- [ ] No Java preview/incubator features used.
- [ ] Proper `@Valid` validation and `GlobalExceptionHandler` exceptions used.

### Concurrency & Performance (`backend-review` / `perf-review`)
- [ ] No read-modify-write race conditions on inventory, credit limits, or balances (atomic conditional SQL `UPDATE` used).
- [ ] No mutable state in singleton beans.
- [ ] `@Transactional` boundaries are short and read-only where applicable; **no network calls** inside `@Transactional`.
- [ ] **Network calls** have explicit timeouts, error handling, and are not executed unbatched inside loops.
- [ ] **Loops** (`for`, `while`, `forEach`, streams) have no N+1 DB/network calls, O(n²) nested scans, or unbounded memory growth (512MB / `-Xmx350m` limit).

### Security & RBAC (`backend-review` / `security-review`)
- [ ] Any new or updated dependency in `pom.xml` is checked for **known CVEs** (P0/P1 blocker if vulnerable).
- [ ] No **SQL injection** (strictly parameterized JPQL/SQL queries; zero string concatenation in queries).
- [ ] Every protected endpoint has the correct `@RequireRole({...})` annotation.
- [ ] No sensitive data (passwords, tokens, stack traces) leaked in DTOs or logs.
- [ ] File uploads (if any) validate extension, MIME type, size limit, and prevent path traversal (`..`).
