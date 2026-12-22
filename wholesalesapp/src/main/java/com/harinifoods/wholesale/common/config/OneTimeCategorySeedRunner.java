package com.harinifoods.wholesale.common.config;

import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * One-time startup seeder that runs strictly AFTER OneTimeDataCleanupRunner (@Order(100))
 * to seed the 5 actual Harini Foods categories and the default B2B price list.
 *
 * Tracked in `app_one_time_tasks` so it runs strictly ONCE per database (local and dev).
 */
@Component
@Order(200)
@RequiredArgsConstructor
@Slf4j
public class OneTimeCategorySeedRunner implements ApplicationRunner {

    private static final String TASK_KEY = "SEED_ACTUAL_CATEGORIES_AND_PRICE_LIST_2026_12_19";
    private static final String ATTA_IMAGE_TASK_KEY = "UPDATE_ATTA_CATEGORY_IMAGE_2026_12_19";
    private static final String ATTA_IMAGE_URL = "/images/atta-besan-maida.png";
    private static final String GRAINS_IMAGE_TASK_KEY = "UPDATE_GRAINS_CATEGORY_IMAGE_2026_12_19";
    private static final String GRAINS_IMAGE_URL = "/images/grains-pulses.png";

    private record CategorySeed(String name, String description, String imageUrl, int sortOrder) {}

    private static final List<CategorySeed> ACTUAL_CATEGORIES = List.of(
            new CategorySeed(
                    "Rice & Basmati",
                    "HMT, Sona Masoori, Broken & Premium Basmati Rice Varieties",
                    "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80",
                    1
            ),
            new CategorySeed(
                    "Grains & Pulses",
                    "Toor Dal, Chana Dal, Masoor Dal, Moong Dal, Urad Gota, Wheat & Peas",
                    GRAINS_IMAGE_URL,
                    2
            ),
            new CategorySeed(
                    "Oils",
                    "Refined Sunflower Oil & Palmolein Cooking Oils in Pouches, Jars & Tins",
                    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80",
                    3
            ),
            new CategorySeed(
                    "Atta, Besan & Maida",
                    "Chakki Atta, Maida, Besan, Sooji & Idli Rawa Wholesale Bags",
                    ATTA_IMAGE_URL,
                    4
            ),
            new CategorySeed(
                    "Spices & Dryfruits",
                    "Chilli Powder, Whole Spices, Cashews, Almonds, Dates & Raisins",
                    "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80",
                    5
            )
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
                log.info("[OneTimeCategorySeed] Task '{}' already executed in this database — skipping.", TASK_KEY);
                updateAttaImageOnce();
                updateGrainsImageOnce();
                return;
            }

            log.info("[OneTimeCategorySeed] Seeding {} actual categories and default price list...",
                    ACTUAL_CATEGORIES.size());

            for (CategorySeed cat : ACTUAL_CATEGORIES) {
                Integer exists = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM categories WHERE LOWER(name) = LOWER(?)",
                        Integer.class,
                        cat.name()
                );
                if (exists == null || exists == 0) {
                    jdbcTemplate.update(
                            """
                            INSERT INTO categories (parent_id, name, description, image_url, sort_order, status, created_at, updated_at)
                            VALUES (NULL, ?, ?, ?, ?, 'Active', NOW(), NOW())
                            """,
                            cat.name(),
                            cat.description(),
                            cat.imageUrl(),
                            cat.sortOrder()
                    );
                    log.info("[OneTimeCategorySeed] Inserted category: {}", cat.name());
                }
            }

            // Ensure default price list exists so Excel product import can store variant prices
            Integer defaultPriceListCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM price_lists WHERE is_default = 1 AND status = 'Active'",
                    Integer.class
            );
            if (defaultPriceListCount == null || defaultPriceListCount == 0) {
                Long firstGroupId = jdbcTemplate.query(
                        "SELECT id FROM customer_groups ORDER BY id ASC LIMIT 1",
                        rs -> rs.next() ? rs.getLong(1) : null
                );
                jdbcTemplate.update(
                        """
                        INSERT INTO price_lists (name, description, customer_group_id, is_default, status, created_at, updated_at)
                        VALUES ('Standard B2B Wholesale Rate', 'Default wholesale price list', ?, 1, 'Active', NOW(), NOW())
                        """,
                        firstGroupId
                );
                log.info("[OneTimeCategorySeed] Inserted default price list.");
            }

            jdbcTemplate.update(
                    "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                    TASK_KEY
            );
            log.info("[OneTimeCategorySeed] Completed task '{}'. Will not run again on future startups.", TASK_KEY);
            updateAttaImageOnce();
            updateGrainsImageOnce();
        } catch (Exception ex) {
            log.error("[OneTimeCategorySeed] Failed while running task '{}': {}", TASK_KEY, ex.getMessage(), ex);
        }
    }

    private void updateAttaImageOnce() {
        Integer imgUpdated = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM app_one_time_tasks WHERE task_key = ?",
                Integer.class,
                ATTA_IMAGE_TASK_KEY
        );
        if (imgUpdated != null && imgUpdated > 0) {
            return;
        }
        jdbcTemplate.update(
                "UPDATE categories SET image_url = ?, updated_at = NOW() WHERE LOWER(name) LIKE '%atta%'",
                ATTA_IMAGE_URL
        );
        jdbcTemplate.update(
                """
                UPDATE product_images pi
                INNER JOIN products p ON pi.product_id = p.id
                INNER JOIN categories c ON p.category_id = c.id
                SET pi.image_url = ?
                WHERE LOWER(c.name) LIKE '%atta%'
                   OR pi.image_url LIKE '%photo-1509440159596-0249088772ff%'
                """,
                ATTA_IMAGE_URL
        );
        jdbcTemplate.update(
                "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                ATTA_IMAGE_TASK_KEY
        );
        log.info("[OneTimeCategorySeed] Updated Atta, Besan & Maida category and product images to {}.", ATTA_IMAGE_URL);
    }

    private void updateGrainsImageOnce() {
        Integer imgUpdated = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM app_one_time_tasks WHERE task_key = ?",
                Integer.class,
                GRAINS_IMAGE_TASK_KEY
        );
        if (imgUpdated != null && imgUpdated > 0) {
            return;
        }
        jdbcTemplate.update(
                "UPDATE categories SET image_url = ?, updated_at = NOW() WHERE LOWER(name) LIKE '%grains%' OR LOWER(name) LIKE '%pulses%'",
                GRAINS_IMAGE_URL
        );
        jdbcTemplate.update(
                """
                UPDATE product_images pi
                INNER JOIN products p ON pi.product_id = p.id
                INNER JOIN categories c ON p.category_id = c.id
                SET pi.image_url = ?
                WHERE LOWER(c.name) LIKE '%grains%'
                   OR LOWER(c.name) LIKE '%pulses%'
                   OR pi.image_url LIKE '%photo-1585994192701-f1a505c817ea%'
                """,
                GRAINS_IMAGE_URL
        );
        jdbcTemplate.update(
                "INSERT INTO app_one_time_tasks (task_key) VALUES (?)",
                GRAINS_IMAGE_TASK_KEY
        );
        log.info("[OneTimeCategorySeed] Updated Grains & Pulses category and product images to {}.", GRAINS_IMAGE_URL);
    }
}
