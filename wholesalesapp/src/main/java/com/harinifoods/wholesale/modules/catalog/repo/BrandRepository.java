package com.harinifoods.wholesale.modules.catalog.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.catalog.model.Brand;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {
    List<Brand> findByStatusOrderByNameAsc(String status);
    Optional<Brand> findByNameIgnoreCase(String name);
}
