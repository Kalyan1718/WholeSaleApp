# WholeSaleApp Frontend (`frontend`) — Rules & Invariants

## Tech Stack
- **Framework:** React 19.3 + Vite 8.3 (JavaScript / JSX, ESM).
- **Routing:** `react-router-dom` v7.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + theme stylesheets in `src/themes/`.
- **Icons:** `lucide-react`.
- **Linter:** `oxlint` (`npm run lint`).

## Directory Structure
```text
frontend/src/
├── App.jsx          # Router, ProtectedRoute, AdminRoute, DeliveryRoute, global providers
├── context/         # Shared UI contexts (ToastContext)
├── components/      # Shared UI components (common/Header, common/BottomNav, etc.)
├── modules/         # Feature modules: account, admin, auth, cart, catalog, checkout, home, wishlist
├── pages/           # Route-level page components (Customer, Admin, Delivery portals)
├── services/        # Centralized REST API client (api.js)
└── themes/          # Theme CSS presets (theme-hmart.css, etc.)
```

## Core Architecture & Coding Rules (Always-On)
1. **Pragmatic, Not Over-Complicated:** Prefer clear, readable functional React components and simple hooks over heavy abstractions, premature state libraries, or deeply nested wrappers.
2. **Centralized API Layer:** All backend HTTP calls must go through `src/services/api.js` (`fetchApi` / `safeFetch`) so `getApiBaseUrl()` and portal-aware `getAuthHeaders()` (`X-User-Role`, `X-Role`) stay consistent. Never hardcode `http://localhost:7777` inside components.
3. **Three-Portal Separation:** Respect the three route/auth boundaries in `App.jsx`:
   - Customer / Supplier (`ProtectedRoute`, `wholesale_customer_user`)
   - Admin (`AdminRoute` under `/admin/*`, `wholesale_admin_user`)
   - Delivery Partner (`DeliveryRoute` under `/delivery/*`, `wholesale_delivery_user`)
4. **Clean State & Effects:** Keep state as local as possible; lift to Context (`AuthContext`, `CartContext`, `WishlistContext`, `ToastContext`) only when truly cross-page. Always handle loading, empty, and error states gracefully without mock data fallbacks.
5. **Security & Hygiene:** Never use `dangerouslySetInnerHTML` with unsanitized API/user data, never leak secrets in `VITE_*` variables, validate file types/sizes on client uploads before sending to backend, and prevent double-submit on checkout/payment/mutation buttons (disable while submitting).

## Deterministic Verification Gate Commands
Run inside `frontend/`:
- **Lint:** `npm run lint`
- **Production Build:** `npm run build`
- **Tests:** Run configured test script (`npm test`) if present in `package.json`.

## Related Playbook
For step-by-step frontend feature/fix workflows, component conventions, and review checklists, read `.agents/skills/hmart-agent-loop/references/webapp-playbook.md`.
