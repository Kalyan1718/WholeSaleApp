package com.harinifoods.wholesale.modules.pricing.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.pricing.model.PriceList;

@Repository
public interface PriceListRepository extends JpaRepository<PriceList, Long> {
    Optional<PriceList> findByIsDefaultTrueAndStatus(String status);
    Optional<PriceList> findByName(String name);
}
