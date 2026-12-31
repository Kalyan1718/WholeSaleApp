# Submodule KT: Party — Customer, Cart & Wishlist (`party/customer`)

> **Source of Truth:** `wholesalesapp/.../modules/party/customer/**`, `frontend/src/modules/auth/**`, `cart/**`, `wishlist/**`, `account/**`

## Backend (`modules/party/customer/`)
- **Entities:** `CustomerGroup`, `Customer` (GST, PAN, `creditLimit`, `creditDays`), `CustomerAddress`, `CustomerCart`.
- **Controllers & Services:**
  - `CustomerController` -> `CustomerService` (registration, login via `CustomerLoginRequest`, profile, addresses, groups).
  - `CustomerCartController` -> `CustomerCartService` (`AddToCartRequest`, `UpdateCartItemRequest`, `CartItemDto`, `CartSummaryDto`).

## Frontend
- **Contexts:** `AuthContext`, `CartContext`, `WishlistContext`.
- **Pages:** `LoginPage.jsx`, `RegisterPage.jsx`, `WishlistPage.jsx`, `AccountPage.jsx`, `CustomerAddressesPage.jsx`.
- **Components:** `modules/cart/components/CartDrawer.jsx`, `modules/wishlist/components/`, `modules/account/components/`.
