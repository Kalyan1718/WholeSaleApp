package com.harinifoods.wholesale.modules.sales.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.sales.model.DeliveryOrderItem;

@Repository
public interface DeliveryOrderItemRepository extends JpaRepository<DeliveryOrderItem, Long> {
    List<DeliveryOrderItem> findByDeliveryOrderId(Long deliveryOrderId);
}
