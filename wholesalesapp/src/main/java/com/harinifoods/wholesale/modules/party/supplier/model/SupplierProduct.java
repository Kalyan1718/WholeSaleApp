package com.harinifoods.wholesale.modules.party.supplier.model;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.ToString;

@Entity
@Table(name = "supplier_products")
@Data
public class SupplierProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "supplier_id")
    @JsonIgnore
    @ToString.Exclude
    private Supplier supplier;

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "lead_time_days")
    private Integer leadTimeDays;

    @Column(name = "min_order_qty", precision = 12, scale = 2)
    private BigDecimal minOrderQty;

    @Column(length = 20)
    private String status;
}
