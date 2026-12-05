package com.harinifoods.wholesale.modules.pricing.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.pricing.model.ProductPrice;

@Repository
public interface ProductPriceRepository extends JpaRepository<ProductPrice, Long> {

    @Query("SELECT pp FROM ProductPrice pp WHERE pp.productVariant.id = :variantId AND pp.status = 'Active' ORDER BY pp.minQuantity ASC")
    List<ProductPrice> findActiveTiersByVariantId(@Param("variantId") Long variantId);

    @Query("SELECT pp FROM ProductPrice pp WHERE pp.productVariant.id IN :variantIds AND pp.status = 'Active' ORDER BY pp.productVariant.id ASC, pp.minQuantity ASC")
    List<ProductPrice> findActiveTiersByVariantIds(@Param("variantIds") List<Long> variantIds);
}
