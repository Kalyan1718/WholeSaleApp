# Domain KT: Ledger & Payments (`ledger`)

> **Source of Truth:** `wholesalesapp/.../modules/ledger/**`, `frontend/src/pages/CustomerCreditPage.jsx`

## Backend (`modules/ledger/`)
- **Entities:** `CustomerLedger`, `Payment`.
- **Controllers & Services:**
  - `CustomerLedgerController` -> `CustomerLedgerService` (`LedgerEntryDto`, `CustomerBalanceDto`).
  - `PaymentController` -> `PaymentService` (`PaymentDto`, `PaymentCreateRequest`).
- **Idempotency Invariant:** Protect payment recording against duplicate submissions via unique payment references / idempotency checks.

## Frontend
- `CustomerCreditPage.jsx` displays customer credit balance and ledger history.
