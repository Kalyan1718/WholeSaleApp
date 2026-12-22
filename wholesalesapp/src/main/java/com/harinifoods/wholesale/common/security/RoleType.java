package com.harinifoods.wholesale.common.security;

/**
 * Standard system roles for Harini Foods Wholesale ERP & B2B Marketplace.
 */
public final class RoleType {

    public static final String CUSTOMER = "CUSTOMER";
    public static final String SUPPLIER = "SUPPLIER";
    public static final String ADMIN = "ADMIN";
    public static final String DELIVERY_PARTNER = "DELIVERY_PARTNER";
    public static final String WAREHOUSE_MANAGER = "WAREHOUSE_MANAGER";
    public static final String SALES_MANAGER = "SALES_MANAGER";

    private RoleType() {
        // Prevent instantiation
    }
}
