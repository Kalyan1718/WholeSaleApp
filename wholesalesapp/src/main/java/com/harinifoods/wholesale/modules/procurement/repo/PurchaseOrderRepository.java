package com.harinifoods.wholesale.modules.procurement.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.procurement.model.PurchaseOrder;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    List<PurchaseOrder> findBySupplierIdOrderByCreatedAtDesc(Long supplierId);
    Optional<PurchaseOrder> findByPoNumber(String poNumber);
}
