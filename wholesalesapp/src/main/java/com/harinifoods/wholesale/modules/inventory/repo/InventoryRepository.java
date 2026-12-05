package com.harinifoods.wholesale.modules.inventory.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.inventory.model.Inventory;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    List<Inventory> findByProductVariantId(Long productVariantId);
    Optional<Inventory> findByWarehouseIdAndProductVariantId(Long warehouseId, Long productVariantId);
}
