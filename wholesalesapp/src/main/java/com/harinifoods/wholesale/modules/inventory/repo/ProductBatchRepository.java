package com.harinifoods.wholesale.modules.inventory.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.inventory.model.ProductBatch;

@Repository
public interface ProductBatchRepository extends JpaRepository<ProductBatch, Long> {
    List<ProductBatch> findByProductVariantId(Long productVariantId);
    List<ProductBatch> findByWarehouseId(Long warehouseId);
}
