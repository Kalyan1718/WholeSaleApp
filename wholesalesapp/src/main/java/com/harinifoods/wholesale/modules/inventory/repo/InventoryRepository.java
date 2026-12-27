package com.harinifoods.wholesale.modules.inventory.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.inventory.model.Inventory;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    List<Inventory> findByProductVariantId(Long productVariantId);
    Optional<Inventory> findByWarehouseIdAndProductVariantId(Long warehouseId, Long productVariantId);

    @Query("SELECT i.productVariant.id, COALESCE(SUM(i.availableQty), 0) FROM Inventory i WHERE i.productVariant.id IN :variantIds GROUP BY i.productVariant.id")
    List<Object[]> sumAvailableQtyByVariantIds(@Param("variantIds") List<Long> variantIds);
}
