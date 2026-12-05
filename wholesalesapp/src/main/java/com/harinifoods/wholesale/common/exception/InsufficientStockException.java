package com.harinifoods.wholesale.common.exception;

import lombok.Getter;

@Getter
public class InsufficientStockException extends RuntimeException {
    private final Long productVariantId;
    private final Integer requestedQuantity;
    private final Integer availableQuantity;

    public InsufficientStockException(Long productVariantId, Integer requestedQuantity, Integer availableQuantity) {
        super(String.format("Insufficient stock for productVariant %d: requested %d, available %d", productVariantId, requestedQuantity, availableQuantity));
        this.productVariantId = productVariantId;
        this.requestedQuantity = requestedQuantity;
        this.availableQuantity = availableQuantity;
    }

    public InsufficientStockException(String message) {
        super(message);
        this.productVariantId = null;
        this.requestedQuantity = null;
        this.availableQuantity = null;
    }
}
