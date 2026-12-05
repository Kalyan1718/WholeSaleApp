package com.harinifoods.wholesale.modules.inventory.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.harinifoods.wholesale.modules.catalog.model.ProductVariant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Entity
@Table(name = "stock_transactions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "warehouse_id")
    @JsonIgnore
    @ToString.Exclude
    private Warehouse warehouse;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_variant_id")
    private ProductVariant productVariant;

    @Column(name = "transaction_type", length = 30)
    private String transactionType; // IN, OUT, ADJUSTMENT, RESERVATION

    @Column(precision = 15, scale = 3)
    private BigDecimal quantity;

    @Column(name = "reference_type", length = 50)
    private String referenceType; // SALES_ORDER, PURCHASE_ORDER, GOODS_RECEIPT, MANUAL

    @Column(name = "reference_id")
    private Long referenceId;

    @Column(name = "transaction_date")
    private LocalDateTime transactionDate;

    @Column(name = "created_by")
    private Long createdBy;

    @PrePersist
    public void onCreate() {
        if (transactionDate == null) {
            transactionDate = LocalDateTime.now();
        }
    }
}
