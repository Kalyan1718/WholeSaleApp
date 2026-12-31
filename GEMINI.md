# WholeSaleApp (Harini Foods / H-Mart B2B) — Global Rules

## Application Overview
- **Product:** Harini Foods B2B Wholesale Platform (`WholeSaleApp`) serving Customers (Retailers/Restaurants), Suppliers, Admins, and Delivery Partners.
- **Repository Layout:**
  - `wholesalesapp/` — Java 25 + Spring Boot 4.1.1 REST API backend (MySQL, Maven wrapper, Docker/Render deployment).
  - `frontend/` — React 19 + Vite 8 + Tailwind CSS v4 SPA (3 portals: Customer/Supplier, Admin, Delivery Partner).
  - `specs/` — Spec-Driven Development (SDD) artifacts:
    - `specs/domains/` — Living domain Knowledge Transfer (KT) docs kept in sync with actual code.
    - `specs/sessions/` — Per-task/session specifications, plans, API contracts, and sign-off records.
  - `.agents/skills/` — Antigravity slash-command skills (`hmart-agent-loop`, `reconcile-specs`) with internal playbooks under `.agents/skills/hmart-agent-loop/references/`.

## Mandatory Spec-Driven Development (SDD) Rules
1. **No Code Without a Spec:** Every feature, bug fix, or refactor must have a session spec under `specs/sessions/` before implementation begins.
   - For standard tasks, run the **`hmart-agent-loop`** skill (full planning, review, implementation, testing, verification gate, and post-signoff spec reconciliation).
   - For small/urgent changes, the developer may explicitly request **Quick-Override Mode** (`override` / `quick-change`): a lightweight session spec is still required, the full multi-reviewer loop is skipped, **but the Verification Gate remains mandatory**.
2. **Code Is the Source of Truth:** `specs/domains/` must reflect actual implemented code. After every session sign-off (or on demand), run the **`reconcile-specs`** skill grounded in `git diff` and real source files.
3. **Full-Stack Contract First:** Whenever a task spans both `wholesalesapp/` and `frontend/`, the session spec must define an explicit **Shared API Contract** (endpoint, HTTP method, headers, request/response JSON fields, error codes) before implementation starts.

## Scope Identification
Classify every request before invoking agents:
- **`backend`** — Changes only inside `wholesalesapp/` or SQL scripts.
- **`frontend`** — Changes only inside `frontend/`.
- **`full-stack`** — Changes touching both `wholesalesapp/` and `frontend/`, or any API contract change.

## Agent Guardrails & Separation of Duties
- **Review agents are strictly Read-Only** (`plan-review`, `backend-review`, `perf-review`, `security-review`, `webapp-review`, `webapp-security-review`): never modify code or files.
- **Implementation agents only edit production source** (`wholesalesapp/src/main/java/**` or `frontend/src/**` excluding test files).
- **Test agents only edit test source** (`wholesalesapp/src/test/java/**` or `frontend/src/**/*.test.*` / `__tests__/**`).
- **Spec reconciler (`reconcile-specs`)** only writes to `specs/domains/**` and only reads `git diff`, codebase files, and `specs/sessions/**`.
- **Mandatory Gate (Max 3 Correction Rounds):** No task may be signed off until all deterministic build/lint/test commands pass and all P0/P1 review blockers are resolved. If the gate still fails after 3 correction rounds, stop and escalate to the developer with full failure logs.

## Local & Deployment Metadata
- **Backend Local Port:** `7777` (base API path `/api/v1/**`, Swagger UI `/swagger-ui.html`, health `/api/health`).
- **Backend Runtime Target:** Docker / Render Free Tier (512MB RAM, `-Xmx350m`, `--spring.profiles.active=dev`). Keep memory footprint lean.
- **Frontend API Proxy:** Defaults to `/api/v1` (overridable via `VITE_API_BASE_URL` or `localStorage.API_BASE_URL`).
- **Git Branching:** Never commit directly to `main`. Branch from `dev/feature` for new features/workflows.
