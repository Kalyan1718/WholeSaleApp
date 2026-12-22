package com.harinifoods.wholesale.common.config;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Runs a one-time cleanup of products, categories, brands, price lists,
 * inventory, carts, orders, invoices, deliveries, payments, and ledger tables
 * on the next application startup in each environment (local and dev).
 *
 * Tracked in `app_one_time_tasks` so it executes strictly ONCE per database
 * and is skipped on all subsequent restarts.
 */
@Component
@Order(100)
@RequiredArgsConstructor
@Slf4j
public class OneTimeDataCleanupRunner implements ApplicationRunner {

    private static final String TASK_KEY = "CLEANUP_PRODUCTS_AND_TRANSACTIONAL_DATA_2026_12_19";
    private static final String TEST_CUSTOMERS_TASK_KEY = "CLEANUP_ONBOARDING_TEST_CUSTOMERS_2026_12_19";
    private static final String TEST_SUPPLIERS_TASK_KEY = "CLEANUP_GAYATHRI_TEST_SUPPLIERS_2026_12_19";

    private static final List<String> TABLES_TO_CLEAN = List.of(
            // 1. Finance & Ledger
            "customer_ledger",
            "payments",
            // 2. Delivery Orders
            "delivery_order_items",
            "delivery_orders",
            // 3. Sales Invoices & Sales Orders
            "sales_invoice_items",
            "sales_invoices",
            "sales_order_items",
            "sales_orders",
            // 4. Procurement (Purchase Orders & Goods Receipts)
            "goods_receipt_items",
            "goods_receipts",
            "purchase_order_items",
            "purchase_orders",
            // 5. Customer Carts
            "customer_cart",
            // 6. Inventory & Stock Movements
            "stock_transactions",
            "inventory",
            "product_batches",
            // 7. Pricing, Price Lists & Supplier-Product Mappings
            "customer_product_prices",
            "product_prices",
            "price_lists",
            "supplier_products",
            // 8. Products, Variants, Images, Categories & Brands
            "product_images",
            "product_variants",
            "products",
            "categories",
            "brands"
    );

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS app_one_time_tasks (
                    task_key VARCHAR(100) PRIMARY KEY,
                    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """);

            Integer alreadyRun = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM app_one_time_tasks WHERE task_key = ?",
                    Integer.class,
                    TASK_KEY
            );

            if (alreadyRun != null && alreadyRun > 0) {
                log.info("[OneTimeCleanup] Task '{}' already executed in this database — skipping.", TASK_KEY);
                cleanupOnboardingTestCustomersOnce();
                cleanupGayathriTestSuppliersOnce();
                return;
            }

            log.info("[OneTimeCleanup] Starting one-time cleanup '{}' across {} tables...",
                    TASK_KEY, TABLES_TO_CLEAN.size());

            int cleanedCount = executeCleanupOnSingleConnection();

            jdbcTemplate.update(
                    "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                    TASK_KEY
            );

            log.info("[OneTimeCleanup] Completed task '{}': truncated {} tables. Will not run again on future startups.",
                    TASK_KEY, cleanedCount);
            cleanupOnboardingTestCustomersOnce();
            cleanupGayathriTestSuppliersOnce();
        } catch (Exception ex) {
            log.error("[OneTimeCleanup] Failed while running task '{}': {}", TASK_KEY, ex.getMessage(), ex);
        }
    }

    private void cleanupOnboardingTestCustomersOnce() {
        Integer alreadyDone = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM app_one_time_tasks WHERE task_key = ?",
                Integer.class,
                TEST_CUSTOMERS_TASK_KEY
        );
        if (alreadyDone != null && alreadyDone > 0) {
            return;
        }

        List<Long> testCustomerIds = jdbcTemplate.queryForList(
                "SELECT id FROM customers WHERE LOWER(name) LIKE '%onboarding test%'",
                Long.class
        );

        if (!testCustomerIds.isEmpty()) {
            String inClause = testCustomerIds.stream()
                    .map(String::valueOf)
                    .collect(java.util.stream.Collectors.joining(","));

            jdbcTemplate.execute((ConnectionCallback<Void>) connection -> {
                try (Statement stmt = connection.createStatement()) {
                    stmt.execute("SET FOREIGN_KEY_CHECKS = 0");
                    try {
                        stmt.execute("DELETE FROM customer_addresses WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM customer_cart WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM customer_product_prices WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM customer_ledger WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM payments WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM sales_invoices WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM sales_orders WHERE customer_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM customers WHERE id IN (" + inClause + ")");
                    } finally {
                        stmt.execute("SET FOREIGN_KEY_CHECKS = 1");
                    }
                }
                return null;
            });
            log.info("[OneTimeCleanup] Removed {} 'Onboarding Test' buyer(s) from customers (IDs: {}).",
                    testCustomerIds.size(), testCustomerIds);
        } else {
            log.info("[OneTimeCleanup] No 'Onboarding Test' buyers found in customers.");
        }

        jdbcTemplate.update(
                "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                TEST_CUSTOMERS_TASK_KEY
        );
    }

    private void cleanupGayathriTestSuppliersOnce() {
        Integer alreadyDone = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM app_one_time_tasks WHERE task_key = ?",
                Integer.class,
                TEST_SUPPLIERS_TASK_KEY
        );
        if (alreadyDone != null && alreadyDone > 0) {
            return;
        }

        List<Long> testSupplierIds = jdbcTemplate.queryForList(
                "SELECT id FROM suppliers WHERE LOWER(name) LIKE '%gayathri millets producer unit%'",
                Long.class
        );

        if (!testSupplierIds.isEmpty()) {
            String inClause = testSupplierIds.stream()
                    .map(String::valueOf)
                    .collect(java.util.stream.Collectors.joining(","));

            jdbcTemplate.execute((ConnectionCallback<Void>) connection -> {
                try (Statement stmt = connection.createStatement()) {
                    stmt.execute("SET FOREIGN_KEY_CHECKS = 0");
                    try {
                        stmt.execute("DELETE FROM supplier_products WHERE supplier_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM purchase_orders WHERE supplier_id IN (" + inClause + ")");
                        stmt.execute("DELETE FROM suppliers WHERE id IN (" + inClause + ")");
                    } finally {
                        stmt.execute("SET FOREIGN_KEY_CHECKS = 1");
                    }
                }
                return null;
            });
            log.info("[OneTimeCleanup] Removed {} 'Gayathri Millets Producer Unit' test supplier(s) (IDs: {}).",
                    testSupplierIds.size(), testSupplierIds);
        } else {
            log.info("[OneTimeCleanup] No 'Gayathri Millets Producer Unit' test suppliers found.");
        }

        jdbcTemplate.update(
                "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                TEST_SUPPLIERS_TASK_KEY
        );
    }

    private int executeCleanupOnSingleConnection() {
        Integer count = jdbcTemplate.execute((ConnectionCallback<Integer>) connection -> {
            int truncated = 0;
            try (Statement stmt = connection.createStatement()) {
                stmt.execute("SET FOREIGN_KEY_CHECKS = 0");
                try {
                    for (String table : TABLES_TO_CLEAN) {
                        if (tableExists(connection, table)) {
                            stmt.execute("TRUNCATE TABLE " + table);
                            truncated++;
                            log.info("[OneTimeCleanup] Truncated table: {}", table);
                        } else {
                            log.warn("[OneTimeCleanup] Table '{}' does not exist — skipping.", table);
                        }
                    }
                } finally {
                    stmt.execute("SET FOREIGN_KEY_CHECKS = 1");
                }
            }
            return truncated;
        });
        return count != null ? count : 0;
    }

    private boolean tableExists(Connection connection, String tableName) throws SQLException {
        String sql = """
                SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = ?
                """;
        try (PreparedStatement ps = connection.prepareStatement(sql)) {
            ps.setString(1, tableName);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && rs.getInt(1) > 0;
            }
        }
    }
}
