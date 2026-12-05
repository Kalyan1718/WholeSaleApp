package com.harinifoods.wholesale.common.aspect;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.harinifoods.wholesale.common.annotation.RequireRole;
import com.harinifoods.wholesale.common.exception.UnauthorizedAccessException;

import jakarta.servlet.http.HttpServletRequest;

/**
 * Aspect that intercepts endpoints annotated with {@link RequireRole}
 * and validates that the calling client possesses the required role.
 */
@Aspect
@Component
@Order(1)
public class RoleAuthorizationAspect {

    public static final String HEADER_USER_ROLE = "X-User-Role";
    public static final String HEADER_ROLE = "X-Role";
    public static final String HEADER_LEGACY_ROLE = "Role";

    @Around("@annotation(com.harinifoods.wholesale.common.annotation.RequireRole) || " +
            "@within(com.harinifoods.wholesale.common.annotation.RequireRole)")
    public Object authorizeRole(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();

        // 1. Resolve @RequireRole annotation on method or declaring class
        RequireRole requireRole = method.getAnnotation(RequireRole.class);
        if (requireRole == null) {
            requireRole = joinPoint.getTarget().getClass().getAnnotation(RequireRole.class);
        }

        if (requireRole == null || requireRole.value().length == 0) {
            return joinPoint.proceed();
        }

        // 2. Extract Caller Role from Request Context
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            // Non-HTTP invocation (e.g. background job / unit test), allow proceed
            return joinPoint.proceed();
        }

        HttpServletRequest request = attributes.getRequest();
        String callerRole = extractCallerRole(request);

        if (callerRole == null || callerRole.isBlank()) {
            throw new UnauthorizedAccessException(
                    "Missing role authorization header. Required one of: " + Arrays.toString(requireRole.value())
            );
        }

        // 3. Normalize caller roles (support comma-separated roles like "CUSTOMER,BUYER")
        Set<String> callerRoles = new HashSet<>();
        for (String r : callerRole.split(",")) {
            callerRoles.add(normalize(r));
        }

        // 4. Check if any caller role matches the required roles
        boolean hasPermission = false;
        for (String allowed : requireRole.value()) {
            String normAllowed = normalize(allowed);
            if (callerRoles.contains(normAllowed) || callerRoles.contains("ADMIN") || callerRoles.contains("ADMINISTRATOR")) {
                hasPermission = true;
                break;
            }
        }

        if (!hasPermission) {
            throw new UnauthorizedAccessException(
                    "Role '" + callerRole + "' does not have permission to access endpoint " +
                    method.getName() + ". Allowed: " + Arrays.toString(requireRole.value())
            );
        }

        return joinPoint.proceed();
    }

    private String extractCallerRole(HttpServletRequest request) {
        String role = request.getHeader(HEADER_USER_ROLE);
        if (role == null || role.isBlank()) {
            role = request.getHeader(HEADER_ROLE);
        }
        if (role == null || role.isBlank()) {
            role = request.getHeader(HEADER_LEGACY_ROLE);
        }
        return role;
    }

    private String normalize(String role) {
        if (role == null) return "";
        String clean = role.trim().toUpperCase();
        if (clean.startsWith("ROLE_")) {
            clean = clean.substring(5);
        }
        return clean;
    }
}
