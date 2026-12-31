# Domain KT: Pricing (`pricing`)

> **Source of Truth:** `wholesalesapp/src/main/java/com/harinifoods/wholesale/modules/pricing/**`

## Entities
- `PriceList`
- `ProductPrice` (tiered/slab wholesale pricing exposed via `PriceTierDto`)
- `CustomerProductPrice` (customer-specific price overrides via `CustomerProductPriceDto` / `CustomerProductPriceRequest`)

## Controller & Service
- `PricingController` -> `PricingService`
- **Repositories:** `PriceListRepository`, `ProductPriceRepository`, `CustomerProductPriceRepository`.

## Frontend Touchpoints
- `frontend/src/modules/catalog/components/TierPriceModal` displays slab/tiered prices for a product.
