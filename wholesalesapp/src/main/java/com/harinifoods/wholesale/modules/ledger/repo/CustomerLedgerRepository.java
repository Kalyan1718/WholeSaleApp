package com.harinifoods.wholesale.modules.ledger.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.ledger.model.CustomerLedger;

@Repository
public interface CustomerLedgerRepository extends JpaRepository<CustomerLedger, Long> {
    List<CustomerLedger> findByCustomerIdOrderByTransactionDateDescCreatedAtDesc(Long customerId);
    Optional<CustomerLedger> findTopByCustomerIdOrderByTransactionDateDescCreatedAtDesc(Long customerId);
    List<CustomerLedger> findByPaymentId(Long paymentId);
}
