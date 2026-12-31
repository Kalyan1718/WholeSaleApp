---
name: hmart-webapp-skill
description: >-
  Frontend implementation, testing, and review playbook for WholeSaleApp
  frontend (React 19, Vite 8, Tailwind CSS v4, React Router 7, oxlint).
  Focuses on clean, non-overcomplicated React patterns, centralized api.js
  usage, 3-portal separation, and frontend security/review checklists.
---

# H-Mart Webapp Skill (`hmart-webapp-skill`)

Playbook for `webapp-implement`, `webapp-test`, `webapp-review`, `webapp-security-review`, and `plan-review` when working on `frontend/`.

Always follow `frontend/GEMINI.md` invariants first.

---

## 1. Feature / Bug-Fix Implementation Procedure (`webapp-implement`)

**Write Guardrail:** Only edit `frontend/src/**` (excluding `*.test.*`, `*.spec.*`, `__tests__/**`). Never edit backend files or test files.

1. **Keep It Simple & Readable:**
   - Use straightforward functional React components and built-in hooks (`useState`, `useEffect`, `useMemo`, `useCallback` only when actually needed).
   - Avoid unnecessary abstraction layers, custom state managers, or over-engineered component hierarchies.
   - Place feature components under `frontend/src/modules/<domain>/components/` and route pages under `frontend/src/pages/`.
2. **Centralized API Calls (`src/services/api.js`):**
   - Add all new REST methods to `src/services/api.js` using `fetchApi` (or `safeFetch` when graceful `null` fallback is desired).
   - Match the exact **Shared API Contract** from `specs/sessions/<id>.md` (endpoint path, HTTP method, payload field names, `ApiResponse.data` unwrapping).
   - Never hardcode backend hostnames (`localhost:7777`) in components.
3. **3-Portal & Auth Discipline:**
   - Respect `ProtectedRoute` (Customer/Supplier), `AdminRoute` (`/admin/*`), and `DeliveryRoute` (`/delivery/*`) in `App.jsx`.
   - Do not cross-read storage keys across portals (`wholesale_customer_user`, `wholesale_admin_user`, `wholesale_delivery_user`).
4. **UX & Mutation Safety:**
   - Always render clean **loading**, **empty**, and **error** states (use `ToastContext` for action feedback; no mock data fallbacks).
   - Disable submit buttons while a mutation (`POST`/`PUT`/`DELETE`) is in flight to prevent accidental double-submissions.
   - Keep layouts responsive (mobile-first Tailwind v4 classes matching existing `theme-hmart.css` styling).

---

## 2. Testing & Verification Procedure (`webapp-test`)

**Write Guardrail:** Only edit `frontend/src/**/*.test.*`, `frontend/src/**/*.spec.*`, or `frontend/src/__tests__/**`. Never edit production components or backend files.

1. If a test runner (`npm test`) is configured in `frontend/package.json`, add/update focused component or utility tests for new logic and run `npm test`.
2. Always run the deterministic frontend gate commands inside `frontend/`:
   - `npm run lint` (`oxlint`)
   - `npm run build` (`vite build --mode dev`)
3. Report exact lint warnings/errors, build output, and test results.

---

## 3. Frontend Review Checklist (`webapp-review`, `webapp-security-review`)

**Guardrail:** Strictly **Read-Only** (`EnableWriteTools: false`). Classify every issue as `P0` (Critical), `P1` (High), `P2` (Medium), or `P3` (Low). Only `P0`/`P1` block the gate.

### Code & React Quality (`webapp-review`)
- [ ] Components are clean, readable, and not over-complicated.
- [ ] All backend calls go through `src/services/api.js` and match the session spec API contract.
- [ ] Loading, error, empty states, and double-submit button guards are handled.
- [ ] No unused variables, broken hooks dependencies, or `oxlint` violations.

### Frontend Security (`webapp-review` / `webapp-security-review`)
- [ ] No `dangerouslySetInnerHTML` with untrusted API/user data (XSS prevention).
- [ ] Portal route guards (`ProtectedRoute`, `AdminRoute`, `DeliveryRoute`) are intact and cannot be bypassed.
- [ ] No hardcoded secrets or credentials in source files or `VITE_*` env vars.
- [ ] External links using `target="_blank"` include `rel="noopener noreferrer"`.
- [ ] Client-side file uploads (if any) validate file type and size before upload.
