---
name: reconcile-specs
description: >-
  Reconciles living domain Knowledge Transfer docs under specs/domains/ against
  actual implemented code (git diff and source files) and completed session specs
  in specs/sessions/. Runs automatically after hmart-agent-loop sign-off or
  independently when the user invokes reconcile-specs.
---

# Reconcile Specs (`reconcile-specs`)

Keep `specs/domains/*.md` accurate as a living KT reference where **actual code is always the source of truth**.

## Strict Guardrails
- **Model:** `Gemini Hydrogen (Low)`
- **Read Allowed:** `git diff`, `git status`, `git log`, `specs/sessions/**`, `specs/domains/**`, `wholesalesapp/**`, `frontend/**`.
- **Write Allowed (STRICT):** **ONLY** `specs/domains/**` (and `specs/README.md` if a brand-new domain doc is added).
- **Forbidden:** NEVER modify any file in `wholesalesapp/`, `frontend/`, `.agents/`, or `specs/sessions/**` (the orchestrator updates the session spec's `RECONCILED` status).

---

## Procedure

1. **Gather Ground Truth from Git & Code:**
   - Run `git status` and `git diff` (or `git diff dev/feature...HEAD` / latest signed-off commit range) to list every modified, added, or deleted source file.
   - Read the relevant session spec(s) in `specs/sessions/` to understand intent, **but always trust actual code over the session plan** if implementation diverged during coding or correction rounds.

2. **Map Changed Files to Modular Domain Docs (`specs/domains/<module>/`):**
   - `wholesalesapp/.../common/**`, `application*.yml` -> `specs/domains/platform/backend-common.md`
   - `frontend/src/App.jsx`, `services/api.js`, `context/**`, `components/**`, `themes/**` -> `specs/domains/platform/frontend-shell.md`
   - `modules/organization/**` -> `specs/domains/organization/README.md`
   - `modules/catalog/**` (excluding Excel import), `frontend/src/modules/catalog/**`, `home/**`, `admin/**` -> `specs/domains/catalog/README.md`
   - `ProductExcelImportService.java`, `ProductImportResultDto.java` -> `specs/domains/catalog/excel-import.md`
   - `modules/pricing/**` -> `specs/domains/pricing/README.md`
   - `modules/inventory/**` -> `specs/domains/inventory/README.md`
   - `modules/procurement/**` -> `specs/domains/procurement/README.md`
   - `modules/party/customer/**`, `frontend/src/modules/auth/**`, `cart/**`, `wishlist/**`, `account/**` -> `specs/domains/party/customer.md`
   - `modules/party/supplier/**` -> `specs/domains/party/supplier.md`
   - `modules/sales/**` (SalesOrder), `CheckoutPage.jsx`, `CustomerOrdersPage.jsx` -> `specs/domains/sales/orders.md`
   - `modules/sales/**` (SalesInvoice) -> `specs/domains/sales/invoices.md`
   - `modules/sales/**` (DeliveryOrder) -> `specs/domains/sales/delivery-orders.md`
   - `modules/delivery/**`, `Delivery*Page.jsx` -> `specs/domains/delivery/README.md`
   - `modules/ledger/**`, `CustomerCreditPage.jsx` -> `specs/domains/ledger/README.md`
   - If a brand-new module or submodule is added in code, create a matching folder/file under `specs/domains/<module>/` and register it in `specs/README.md`.

3. **Verify Against Real Code & Update `specs/domains/*.md`:**
   - Add newly created entities, controllers, services, DTO contracts, routes, portals, or concurrency/idempotency invariants.
   - Remove or correct anything that was deleted or renamed in code.
   - Fix any stale KT flagged by `plan-review`.
   - Keep each domain doc concise, structured, and scannable so `planner` can load it cleanly without token bloat.

4. **Output Reconciliation Report:**
   Return a brief summary listing:
   - Which `specs/domains/*.md` files were updated.
   - Exact bullet list of KT additions/corrections verified from code.
   - Confirmation that zero files outside `specs/domains/` were modified.
