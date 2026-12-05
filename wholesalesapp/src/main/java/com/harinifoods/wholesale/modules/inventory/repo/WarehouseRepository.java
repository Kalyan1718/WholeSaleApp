package com.harinifoods.wholesale.modules.inventory.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.harinifoods.wholesale.modules.inventory.model.Warehouse;

@Repository
public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {
    // Additional query methods can be added as needed
}
