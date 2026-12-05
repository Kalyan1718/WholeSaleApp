package com.harinifoods.wholesale.modules.party.customer.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.party.customer.model.CustomerCart;

@Repository
public interface CustomerCartRepository extends JpaRepository<CustomerCart, Long> {
    List<CustomerCart> findByCustomerIdOrderByUpdatedAtDesc(Long customerId);
    Optional<CustomerCart> findByCustomerIdAndProductVariantId(Long customerId, Long productVariantId);
    void deleteByCustomerId(Long customerId);
    void deleteByCustomerIdAndProductVariantId(Long customerId, Long productVariantId);
}
