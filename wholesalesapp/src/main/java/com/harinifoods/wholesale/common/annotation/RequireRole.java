package com.harinifoods.wholesale.common.annotation;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Custom annotation to specify required security roles for controller endpoints or classes.
 * Validated by {@link com.harinifoods.wholesale.common.aspect.RoleAuthorizationAspect}.
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequireRole {
    /**
     * Allowed roles for accessing this endpoint.
     * e.g., {"CUSTOMER"}, {"SUPPLIER"}, {"ADMIN"}, {"CUSTOMER", "ADMIN"}
     */
    String[] value();
}
