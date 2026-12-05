package com.harinifoods.wholesale.modules.catalog.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "units")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Unit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(name = "short_name", length = 20)
    private String shortName;

    @Column(name = "unit_type", length = 30)
    private String unitType;

    @Column(name = "conversion_factor", precision = 13, scale = 4)
    private BigDecimal conversionFactor;

    @Column(length = 20)
    @Builder.Default
    private String status = "Active";
}
