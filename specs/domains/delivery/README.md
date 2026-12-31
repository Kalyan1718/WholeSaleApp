# Domain KT: Delivery Partners (`delivery`)

> **Source of Truth:** `wholesalesapp/.../modules/delivery/**`, `frontend/src/pages/DeliveryLoginPage.jsx`, `DeliveryRegisterPage.jsx`, `DeliveryDashboardPage.jsx`

## Backend (`modules/delivery/`)
- **Entity:** `DeliveryPartner`.
- **Controller & Service:** `DeliveryPartnerController` -> `DeliveryPartnerService` (`DeliveryPartnerDto`, `DeliveryPartnerCreateRequest`, `DeliveryPartnerLoginRequest`, `DeliveryOrderActionRequest`).
- **Config:** `DeliverySchemaInitializer` bootstraps delivery-specific schema elements.

## Frontend (Delivery Portal)
- Guarded by `DeliveryRoute` (`isDeliveryPartner`, storage key `wholesale_delivery_user`).
- Pages: `DeliveryLoginPage.jsx`, `DeliveryRegisterPage.jsx`, `DeliveryDashboardPage.jsx`.
