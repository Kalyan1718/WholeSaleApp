package com.harinifoods.wholesale.modules.sales.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.sales.model.SalesInvoice;

@Repository
public interface SalesInvoiceRepository extends JpaRepository<SalesInvoice, Long> {
    List<SalesInvoice> findByCustomerIdOrderByInvoiceDateDesc(Long customerId);
    Optional<SalesInvoice> findBySalesOrderId(Long salesOrderId);
    Optional<SalesInvoice> findByInvoiceNumber(String invoiceNumber);
}
