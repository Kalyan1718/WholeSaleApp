package com.harinifoods.wholesale.modules.inventory.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.inventory.model.StockTransaction;

@Repository
public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {
    List<StockTransaction> findByWarehouseIdOrderByTransactionDateDesc(Long warehouseId);
    List<StockTransaction> findByProductVariantIdOrderByTransactionDateDesc(Long productVariantId);
}
