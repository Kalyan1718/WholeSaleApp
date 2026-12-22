-- ============================================================================
-- DATA CLEANUP SCRIPT (LOCAL & DEV DATABASES)
-- ============================================================================
-- Purpose:
--   Removes all products, variants, categories, brands, price lists, pricing,
--   inventory, carts, purchase orders, sales orders, invoices, deliveries,
--   payments, and customer ledger data.
--
-- Preserves essential master & account data:
--   organizations, branches, warehouses, roles, users, user_roles,
--   customer_groups, customers, customer_addresses, suppliers,
--   delivery_partners, units.
--
-- Usage:
--   Select your target database (e.g., harini_foods in local, or your dev DB)
--   before executing this script manually.
-- ============================================================================

-- USE harini_foods; -- Uncomment and adjust if not already selected in your SQL client

SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. FINANCE & LEDGER
-- ----------------------------------------------------------------------------
TRUNCATE TABLE customer_ledger;
TRUNCATE TABLE payments;

-- ----------------------------------------------------------------------------
-- 2. DELIVERY ORDERS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE delivery_order_items;
TRUNCATE TABLE delivery_orders;

-- ----------------------------------------------------------------------------
-- 3. SALES INVOICES & SALES ORDERS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE sales_invoice_items;
TRUNCATE TABLE sales_invoices;
TRUNCATE TABLE sales_order_items;
TRUNCATE TABLE sales_orders;

-- ----------------------------------------------------------------------------
-- 4. PROCUREMENT (PURCHASE ORDERS & GOODS RECEIPTS)
-- ----------------------------------------------------------------------------
TRUNCATE TABLE goods_receipt_items;
TRUNCATE TABLE goods_receipts;
TRUNCATE TABLE purchase_order_items;
TRUNCATE TABLE purchase_orders;

-- ----------------------------------------------------------------------------
-- 5. CUSTOMER CARTS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE customer_cart;

-- ----------------------------------------------------------------------------
-- 6. INVENTORY & STOCK MOVEMENTS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE stock_transactions;
TRUNCATE TABLE inventory;
TRUNCATE TABLE product_batches;

-- ----------------------------------------------------------------------------
-- 7. PRODUCT PRICING, PRICE LISTS & SUPPLIER-PRODUCT MAPPINGS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE customer_product_prices;
TRUNCATE TABLE product_prices;
TRUNCATE TABLE price_lists;
TRUNCATE TABLE supplier_products;

-- ----------------------------------------------------------------------------
-- 8. PRODUCTS, VARIANTS, IMAGES, CATEGORIES & BRANDS
-- ----------------------------------------------------------------------------
TRUNCATE TABLE product_images;
TRUNCATE TABLE product_variants;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE brands;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- VERIFICATION: Check row counts after cleanup
-- ============================================================================
SELECT 'CLEANED' AS section, 'products' AS table_name, COUNT(*) AS row_count FROM products
UNION ALL SELECT 'CLEANED', 'product_variants', COUNT(*) FROM product_variants
UNION ALL SELECT 'CLEANED', 'product_images', COUNT(*) FROM product_images
UNION ALL SELECT 'CLEANED', 'categories', COUNT(*) FROM categories
UNION ALL SELECT 'CLEANED', 'brands', COUNT(*) FROM brands
UNION ALL SELECT 'CLEANED', 'price_lists', COUNT(*) FROM price_lists
UNION ALL SELECT 'CLEANED', 'product_prices', COUNT(*) FROM product_prices
UNION ALL SELECT 'CLEANED', 'customer_product_prices', COUNT(*) FROM customer_product_prices
UNION ALL SELECT 'CLEANED', 'supplier_products', COUNT(*) FROM supplier_products
UNION ALL SELECT 'CLEANED', 'inventory', COUNT(*) FROM inventory
UNION ALL SELECT 'CLEANED', 'product_batches', COUNT(*) FROM product_batches
UNION ALL SELECT 'CLEANED', 'stock_transactions', COUNT(*) FROM stock_transactions
UNION ALL SELECT 'CLEANED', 'customer_cart', COUNT(*) FROM customer_cart
UNION ALL SELECT 'CLEANED', 'purchase_orders', COUNT(*) FROM purchase_orders
UNION ALL SELECT 'CLEANED', 'purchase_order_items', COUNT(*) FROM purchase_order_items
UNION ALL SELECT 'CLEANED', 'goods_receipts', COUNT(*) FROM goods_receipts
UNION ALL SELECT 'CLEANED', 'goods_receipt_items', COUNT(*) FROM goods_receipt_items
UNION ALL SELECT 'CLEANED', 'sales_orders', COUNT(*) FROM sales_orders
UNION ALL SELECT 'CLEANED', 'sales_order_items', COUNT(*) FROM sales_order_items
UNION ALL SELECT 'CLEANED', 'sales_invoices', COUNT(*) FROM sales_invoices
UNION ALL SELECT 'CLEANED', 'sales_invoice_items', COUNT(*) FROM sales_invoice_items
UNION ALL SELECT 'CLEANED', 'delivery_orders', COUNT(*) FROM delivery_orders
UNION ALL SELECT 'CLEANED', 'delivery_order_items', COUNT(*) FROM delivery_order_items
UNION ALL SELECT 'CLEANED', 'payments', COUNT(*) FROM payments
UNION ALL SELECT 'CLEANED', 'customer_ledger', COUNT(*) FROM customer_ledger
UNION ALL SELECT 'PRESERVED', 'organizations', COUNT(*) FROM organizations
UNION ALL SELECT 'PRESERVED', 'branches', COUNT(*) FROM branches
UNION ALL SELECT 'PRESERVED', 'warehouses', COUNT(*) FROM warehouses
UNION ALL SELECT 'PRESERVED', 'roles', COUNT(*) FROM roles
UNION ALL SELECT 'PRESERVED', 'users', COUNT(*) FROM users
UNION ALL SELECT 'PRESERVED', 'user_roles', COUNT(*) FROM user_roles
UNION ALL SELECT 'PRESERVED', 'customer_groups', COUNT(*) FROM customer_groups
UNION ALL SELECT 'PRESERVED', 'customers', COUNT(*) FROM customers
UNION ALL SELECT 'PRESERVED', 'customer_addresses', COUNT(*) FROM customer_addresses
UNION ALL SELECT 'PRESERVED', 'suppliers', COUNT(*) FROM suppliers
UNION ALL SELECT 'PRESERVED', 'delivery_partners', COUNT(*) FROM delivery_partners
UNION ALL SELECT 'PRESERVED', 'units', COUNT(*) FROM units;
