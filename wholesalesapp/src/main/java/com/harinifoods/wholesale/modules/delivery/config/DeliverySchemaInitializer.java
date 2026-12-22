package com.harinifoods.wholesale.modules.delivery.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Ensures the delivery_partners table and sales_orders delivery columns exist
 * even when spring.jpa.hibernate.ddl-auto=none.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DeliverySchemaInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS delivery_partners (
                    id BIGINT AUTO_INCREMENT PRIMARY KEY,
                    partner_code VARCHAR(50) UNIQUE,
                    name VARCHAR(150) NOT NULL,
                    mobile VARCHAR(20) NOT NULL UNIQUE,
                    email VARCHAR(150),
                    password_hash VARCHAR(255) NOT NULL,
                    vehicle_type VARCHAR(50),
                    vehicle_number VARCHAR(50),
                    license_number VARCHAR(50),
                    city VARCHAR(100),
                    status VARCHAR(30) DEFAULT 'Active',
                    availability_status VARCHAR(30) DEFAULT 'Available',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                )
            """);

            ensureSalesOrderColumn("delivery_partner_id", "BIGINT NULL");
            ensureSalesOrderColumn("delivery_assignment_status", "VARCHAR(30) NULL");
            ensureSalesOrderColumn("delivery_rejection_reason", "VARCHAR(255) NULL");

            seedDefaultDeliveryPartner();
        } catch (Exception ex) {
            log.warn("Could not auto-verify delivery schema (check DB permissions/connection): {}", ex.getMessage());
        }
    }

    private void seedDefaultDeliveryPartner() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM delivery_partners WHERE mobile = ?",
                Integer.class,
                "9000000010"
        );
        if (count == null || count == 0) {
            jdbcTemplate.update(
                    """
                    INSERT INTO delivery_partners
                    (partner_code, name, mobile, email, password_hash, vehicle_type, vehicle_number, license_number, city, status, availability_status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', 'Available')
                    """,
                    "DP-100001",
                    "Ramesh Fleet Express",
                    "9000000010",
                    "ramesh.delivery@harinifoods.com",
                    "HASH_DELIVERY",
                    "Mini Truck",
                    "AP31AB1234",
                    "AP0312020001234",
                    "Visakhapatnam"
            );
            log.info("Seeded default delivery partner 9000000010");
        }
    }

    private void ensureSalesOrderColumn(String columnName, String columnDef) {
        Integer count = jdbcTemplate.queryForObject(
                """
                SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'sales_orders'
                  AND COLUMN_NAME = ?
                """,
                Integer.class,
                columnName
        );
        if (count == null || count == 0) {
            jdbcTemplate.execute("ALTER TABLE sales_orders ADD COLUMN " + columnName + " " + columnDef);
            log.info("Added column {} to sales_orders", columnName);
        }
    }
}
