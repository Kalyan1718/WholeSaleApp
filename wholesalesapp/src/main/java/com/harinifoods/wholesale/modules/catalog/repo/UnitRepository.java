package com.harinifoods.wholesale.modules.catalog.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.catalog.model.Unit;

@Repository
public interface UnitRepository extends JpaRepository<Unit, Long> {
    Optional<Unit> findByShortNameIgnoreCase(String shortName);
    Optional<Unit> findByNameIgnoreCase(String name);
}
