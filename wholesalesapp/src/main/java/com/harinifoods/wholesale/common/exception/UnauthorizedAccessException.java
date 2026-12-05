package com.harinifoods.wholesale.common.exception;

/**
 * Thrown when an authenticated entity (Customer, Supplier, User) attempts to access
 * an API endpoint without the required role permission.
 */
public class UnauthorizedAccessException extends RuntimeException {

    public UnauthorizedAccessException(String message) {
        super(message);
    }
}
