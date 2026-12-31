# Session Spec: `<NNN-short-kebab-title>`

- **Date:** YYYY-MM-DD
- **Scope:** `backend` | `frontend` | `full-stack`
- **Mode:** `full-loop` | `quick-override`
- **Impacted Domains:** `platform` | `organization` | `catalog` | `pricing` | `inventory` | `procurement` | `party/customer` | `party/supplier` | `sales/orders` | `sales/invoices` | `sales/delivery-orders` | `delivery` | `ledger`
- **Status:** `DRAFT` | `APPROVED` | `IN_PROGRESS` | `GATE_FAILED` | `SIGNED_OFF` | `RECONCILED`

---

## 1. Problem Statement & Goals
_Describe WHAT needs to change and WHY._

## 2. Requirements & Scope Boundaries
### In Scope
- [ ] ...

### Out of Scope
- ...

## 3. Shared API Contract _(Required when Scope = `full-stack` or any API changes)_
| Method | Endpoint | Required Role (`@RequireRole`) | Request Payload / Params | Success Response (`ApiResponse<T>`) | Error Cases |
|---|---|---|---|---|---|
| `POST` | `/api/v1/...` | `ADMIN` | `{ ... }` | `{ success: true, data: { ... } }` | `400`, `404`, `409` |

## 4. Technical Plan
### Backend (`wholesalesapp`)
- **Files to Create/Modify (`src/main/java`):** ...
- **Concurrency / Idempotency Notes:** ...
- **Tests (`src/test/java`):** ...

### Frontend (`frontend`)
- **Files to Create/Modify (`src/`):** ...
- **UI States (loading / empty / error / double-submit guard):** ...
- **Tests / Verification:** ...

## 5. Task Breakdown
- [ ] Task 1: ...
- [ ] Task 2: ...

## 6. Acceptance Criteria
1. ...
2. ...

## 7. Gate & Sign-Off Log
- **Plan Review:** `PENDING` | `APPROVED` | `SKIPPED (quick-override)`
- **Code/Security/Perf Review:** `PENDING` | `PASS` | `SKIPPED (quick-override)`
- **Verification Gate Rounds:** `0 / 3`
  - Round 1: _command outputs & status_
- **Developer Sign-Off:** `PENDING` | `APPROVED`
- **Spec Reconciled (`specs/domains/`):** `PENDING` | `DONE`
