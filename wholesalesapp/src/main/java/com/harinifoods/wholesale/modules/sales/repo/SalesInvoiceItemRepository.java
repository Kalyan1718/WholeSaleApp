package com.harinifoods.wholesale.modules.sales.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.sales.model.SalesInvoiceItem;

@Repository
public interface SalesInvoiceItemRepository extends JpaRepository<SalesInvoiceItem, Long> {
    List<SalesInvoiceItem> findBySalesInvoiceId(Long salesInvoiceId);
}
