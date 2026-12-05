package com.harinifoods.wholesale.modules.pricing.repo;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.pricing.model.CustomerProductPrice;

@Repository
public interface CustomerProductPriceRepository extends JpaRepository<CustomerProductPrice, Long> {
    List<CustomerProductPrice> findByCustomerId(Long customerId);

    @Query("SELECT cpp FROM CustomerProductPrice cpp WHERE cpp.customer.id = :customerId " +
           "AND cpp.productVariant.id = :variantId " +
           "AND (cpp.effectiveFrom IS NULL OR cpp.effectiveFrom <= :date) " +
           "AND (cpp.effectiveTo IS NULL OR cpp.effectiveTo >= :date) " +
           "AND cpp.status = 'Active'")
    Optional<CustomerProductPrice> findActiveCustomerPrice(
            @Param("customerId") Long customerId,
            @Param("variantId") Long variantId,
            @Param("date") LocalDate date);
}
