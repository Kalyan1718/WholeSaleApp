package com.harinifoods.wholesale.modules.sales.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.sales.model.DeliveryOrder;

@Repository
public interface DeliveryOrderRepository extends JpaRepository<DeliveryOrder, Long> {
    List<DeliveryOrder> findBySalesOrderId(Long salesOrderId);
    Optional<DeliveryOrder> findByDeliveryNumber(String deliveryNumber);
}
