---
name: hmart-agent-loop
description: >-
  Orchestrates Spec-Driven Development for WholeSaleApp (Harini Foods / H-Mart).
  Detects scope (backend, frontend, or full-stack), invokes specialized subagents
  with strict tool/path guardrails and model tiers, enforces a mandatory 3-round
  verification gate, supports quick-override mode, and triggers reconcile-specs
  after sign-off. Use when the user asks to run hmart-agent-loop or implement a
  feature/fix using the agentic workflow.
---

# H-Mart Agent Loop (`hmart-agent-loop`)

You are the **Orchestrator** for WholeSaleApp's Spec-Driven Development (SDD) loop. Follow this procedure strictly.

---

## 1. Detect Scope & Mode

### Scope
- **`backend`** — Changes confined to `wholesalesapp/` or SQL scripts.
- **`frontend`** — Changes confined to `frontend/`.
- **`full-stack`** — Changes touching both `wholesalesapp/` and `frontend/`, or any REST API contract change.

### Mode
- **`full-loop` (Default):** Full planning, code-grounded plan review, implementation, testing, review, mandatory gate, sign-off, and spec reconciliation.
- **`quick-override` (Explicit user request: `override` / `quick-change`):**
  - Still creates a lightweight session spec under `specs/sessions/`.
  - Skips `plan-review` and post-implementation review agents (`backend-review`, `webapp-review`, `perf-review`, `security-review`).
  - Runs targeted implementation + test updates.
  - **Verification Gate is STILL MANDATORY (max 3 correction rounds).**
  - Runs `reconcile-specs` after developer sign-off.

---

## 2. Subagent Matrix (Guardrails, Tool Grants, Skills & Model Tiers)

Every subagent has a dedicated definition file under **`.agents/agents/<name>.md`**.
Before invoking any subagent:
1. Read `.agents/agents/<name>.md`.
2. Call `define_subagent` using its exact `Name`, `EnableWriteTools`, `EnableMCPTools`, `EnableSubagentTools`, and full body as `SystemPrompt` (preserving its Allowed/Forbidden Write Paths and Required Skill Loads).
3. Call `invoke_subagent` with its assigned `Model` tier from the table below.
4. Repo-wide hard guardrails (blocking commits/pushes to `main`, force-pushes, `.env`/secret edits, and destructive commands) are additionally enforced deterministically by **`.agents/hooks.json`**.

| Agent | Definition File | Model (`invoke_subagent`) | `EnableWriteTools` | Read Scope | Allowed Write Paths (Strict) | Required Playbook / Skill |
|---|---|---|---|---|---|---|
| `planner` | `.agents/agents/planner.md` | `Gemini Neon (High)` | `true` | `GEMINI.md`, `specs/domains/**`, `specs/sessions/TEMPLATE.md` | **ONLY** `specs/sessions/**` | None (uses `specs/domains/**`) |
| `plan-review` | `.agents/agents/plan-review.md` | `Gemini Carbon (High)` | `true` | Actual codebase (`wholesalesapp/**`, `frontend/**`), `specs/domains/**`, `specs/sessions/**` | **ONLY** `specs/sessions/**` (NEVER edit source/test code) | `references/backend-playbook.md` and/or `references/webapp-playbook.md` |
| `backend-implement` | `.agents/agents/backend-implement.md` | `Gemini Neon (Medium)` | `true` | `wholesalesapp/**`, `specs/sessions/**` | **ONLY** `wholesalesapp/src/main/java/**` (+ `src/main/resources/**` only if listed in spec) | `references/backend-playbook.md` |
| `backend-test` | `.agents/agents/backend-test.md` | `Gemini Helium (Medium)` | `true` | `wholesalesapp/**`, `specs/sessions/**` | **ONLY** `wholesalesapp/src/test/java/**` (+ `src/test/resources/**`) | `references/backend-playbook.md` |
| `backend-review` | `.agents/agents/backend-review.md` | `Gemini Neon (High)` | `false` (**Read-Only**) | `git diff`, `wholesalesapp/**`, `specs/sessions/**` | **NONE** | `references/backend-playbook.md` |
| `perf-review` *(mandatory on trigger)* | `.agents/agents/perf-review.md` | `Gemini Carbon (High)` | `false` (**Read-Only**) | `git diff`, `wholesalesapp/**`, `specs/sessions/**` | **NONE** | `references/backend-playbook.md` |
| `security-review` *(mandatory on trigger)* | `.agents/agents/security-review.md` | `Gemini Carbon (High)` | `false` (**Read-Only**) | `git diff`, `wholesalesapp/**`, `specs/sessions/**` | **NONE** | `references/backend-playbook.md` |
| `webapp-implement` | `.agents/agents/webapp-implement.md` | `Gemini Helium (High)` | `true` | `frontend/**`, `specs/sessions/**` | **ONLY** `frontend/src/**` (excluding `*.test.*`, `*.spec.*`, `__tests__/**`) | `references/webapp-playbook.md` |
| `webapp-test` | `.agents/agents/webapp-test.md` | `Gemini Hydrogen (Medium)` | `true` | `frontend/**`, `specs/sessions/**` | **ONLY** `frontend/src/**/*.test.*`, `frontend/src/**/*.spec.*`, `frontend/src/__tests__/**` | `references/webapp-playbook.md` |
| `webapp-review` | `.agents/agents/webapp-review.md` | `Gemini Neon (Medium)` | `false` (**Read-Only**) | `git diff`, `frontend/**`, `specs/sessions/**` | **NONE** | `references/webapp-playbook.md` |
| `webapp-security-review` *(mandatory on trigger)* | `.agents/agents/webapp-security-review.md` | `Gemini Carbon (Medium)` | `false` (**Read-Only**) | `git diff`, `frontend/**`, `specs/sessions/**` | **NONE** | `references/webapp-playbook.md` |
| `reconcile-specs` | `.agents/agents/reconcile-specs.md` | `Gemini Hydrogen (Low)` | `true` | `git diff`, codebase, `specs/sessions/**` | **ONLY** `specs/domains/**` (NEVER edit source code or `specs/sessions/**`) | `reconcile-specs` |

---

## 3. Execution Steps (`full-loop`)

### Step 1: Plan (`planner`)
1. Invoke `planner` (`Gemini Neon (High)`). It reads `specs/domains/*.md` and `specs/sessions/TEMPLATE.md` and creates `specs/sessions/<NNN-slug>.md`.
2. For `full-stack` scope, `planner` **must** include an explicit **Shared API Contract** table (method, path, `@RequireRole`, request JSON, `ApiResponse<T>` shape, error codes).

### Step 2: Code-Grounded Plan Review (`plan-review`)
1. Invoke `plan-review` (`Gemini Carbon (High)`) on `specs/sessions/<NNN-slug>.md`.
2. `plan-review` inspects the **actual existing code** in `wholesalesapp/` and/or `frontend/` to verify file paths, entity fields, DTO names, routes, and invariants against the plan (since `planner` worked from `specs/domains/` KT).
3. If drift or gaps exist, `plan-review` updates `specs/sessions/<NNN-slug>.md` directly and notes any stale domain KT for later reconciliation, then marks `Plan Review: APPROVED`.
4. Present the approved session spec to the developer for confirmation if requirements were ambiguous or high-impact.

### Step 3: Implementation & Tests (Scoped)
- **`backend` scope:** Run `backend-implement` -> then `backend-test`.
- **`frontend` scope:** Run `webapp-implement` -> then `webapp-test`.
- **`full-stack` scope:** Because the Shared API Contract is locked in Step 2, you may run `backend-implement` and `webapp-implement` **in parallel**, followed by `backend-test` and `webapp-test` **in parallel**.

### Step 4: Read-Only Reviews
- Run `backend-review` and/or `webapp-review` (matching scope) in parallel.
- **Mandatory Specialist Triggers** (inspect `git diff` and invoke in parallel whenever triggered):
  - **`security-review` is MANDATORY** when:
    - Any dependency is added or updated (`wholesalesapp/pom.xml`) — **must check for known CVEs**
    - Any SQL / JPQL / `@Query` / native query is added or modified — **must check for SQL injection**
    - Auth, `@RequireRole`, login, payments/ledger, or file uploads are touched
  - **`webapp-security-review` is MANDATORY** when:
    - Any frontend dependency is added or updated (`frontend/package.json`) — **must check for known CVEs**
    - Portal routing/auth (`App.jsx`, `AuthContext`, `api.js`), file uploads, or HTML rendering are touched
  - **`perf-review` is MANDATORY** when:
    - **Any network call** is added or modified (`RestClient`, `RestTemplate`, `WebClient`, `HttpClient`, external APIs)
    - **Any loop** (`for`, `while`, `do`, `forEach`, stream iterations) is added or modified in production code
    - Complex queries, pagination, batch/Excel jobs, or hot stock/order paths are touched
- Reviewers classify every finding as:
  - **P0 (Critical)** / **P1 (High):** Gate blocker (must be fixed).
  - **P2 (Medium)** / **P3 (Low):** Advisory note (does **not** fail the gate).

### Step 5: Mandatory Verification Gate (Max 3 Correction Rounds)
Run deterministic verification commands matching scope:
- **Backend Gate** (in `wholesalesapp/`):
  - `.\mvnw.cmd test` (covers compile + unit/integration tests)
- **Frontend Gate** (in `frontend/`):
  - `npm run lint`
  - `npm run build`
  - `npm test` (if a `test` script is configured in `frontend/package.json`)
- **Full-Stack Gate:** Both Backend Gate and Frontend Gate + verify frontend `api.js` payloads match backend DTOs.
- **Review Blocker Check:** Zero unresolved P0/P1 findings.

#### Correction Loop (Circuit Breaker = 3 Rounds)
- **If Gate PASSES:** Record outputs in `specs/sessions/<NNN-slug>.md` -> proceed to Step 6.
- **If Gate FAILS (Round 1, 2, or 3):**
  1. Send exact failing test/build logs and P0/P1 findings to the responsible implementation/test agent (`backend-implement`/`backend-test` or `webapp-implement`/`webapp-test`).
  2. Re-run the Gate.
- **If Gate STILL FAILS after 3 Correction Rounds:**
  1. Set session spec status to `GATE_FAILED`.
  2. **STOP immediately** (do not attempt Round 4).
  3. Report the exact failing commands, stack traces, and remaining P0/P1 issues clearly to the developer so they can inspect and advise.

### Step 6: Developer Sign-Off & Post-Signoff Spec Reconciliation
1. Present a concise summary of changes, gate pass evidence, and any P2/P3 advisory notes for developer sign-off.
2. Once the developer signs off, update session spec status to `SIGNED_OFF` and automatically invoke **`reconcile-specs`** (`Gemini Hydrogen (Low)`) to sync `specs/domains/*.md` from `git diff` and real source code.
3. Mark session spec status as `RECONCILED`.

---

## 4. Quick-Override Mode (`override` / `quick-change`)
When the developer explicitly asks for a quick override:
1. Create a concise session spec in `specs/sessions/<NNN-slug>.md` with `Mode: quick-override` (Scope, Goal, Files, Acceptance Criteria).
2. Skip `plan-review` and post-implementation review agents.
3. Run only the scoped `*-implement` and `*-test` agents.
4. **Still run Step 5 (Mandatory Verification Gate, max 3 correction rounds).** Never skip the gate.
5. After developer sign-off, run **`reconcile-specs`**.
