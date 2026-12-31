# Platform KT: Frontend Shell & API Client

> **Source of Truth:** `frontend/src/App.jsx`, `frontend/src/services/api.js`, `frontend/src/context/**`, `frontend/src/components/**`, `frontend/src/themes/**`

## 1. Global Providers (`App.jsx`)
`ToastProvider` -> `AuthProvider` -> `CartProvider` -> `WishlistProvider`.

## 2. Three Isolated Portals
1. **Customer / Supplier Portal:** Guarded by `ProtectedRoute` (`isCustomer || isSupplier`), storage key `wholesale_customer_user`. Routes: `/`, `/category`, `/category/:categoryId`, `/checkout`, `/wishlist`, `/account`, `/orders`, `/credit`, `/addresses`, `/login`, `/register`.
2. **Admin Portal:** Guarded by `AdminRoute` (`isAdmin`), storage key `wholesale_admin_user`. Routes under `/admin/*` (`/admin/login`, `/admin/...`).
3. **Delivery Partner Portal:** Guarded by `DeliveryRoute` (`isDeliveryPartner`), storage key `wholesale_delivery_user`. Routes under `/delivery/*` (`/delivery/login`, `/delivery/register`, `/delivery/...`).

## 3. Centralized API Client (`src/services/api.js`)
- `getApiBaseUrl()` resolves `localStorage.API_BASE_URL` -> `import.meta.env.VITE_API_BASE_URL` -> `/api/v1`.
- `getAuthHeaders()` automatically injects `X-User-Role` and `X-Role` based on the active portal route.
- `fetchApi(url, options)` throws on non-2xx HTTP status; `safeFetch(url, options)` logs a warning and returns `null`.
- Shared chrome: `Header`, `BottomNav` (hidden on `/admin` and `/delivery` portal routes), Tailwind v4 + `src/themes/theme-hmart.css`.
