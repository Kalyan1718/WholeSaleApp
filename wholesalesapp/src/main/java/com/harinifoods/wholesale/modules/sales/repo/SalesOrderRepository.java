package com.harinifoods.wholesale.modules.sales.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.sales.model.SalesOrder;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    List<SalesOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<SalesOrder> findByDeliveryPartnerIdOrderByCreatedAtDesc(Long deliveryPartnerId);
    Optional<SalesOrder> findByOrderNumber(String orderNumber);
}
