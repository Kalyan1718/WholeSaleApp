package com.harinifoods.wholesale.modules.catalog.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.harinifoods.wholesale.modules.catalog.model.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByParentIsNullOrderBySortOrderAsc();

    List<Category> findByParentIdOrderBySortOrderAsc(Long parentId);

    List<Category> findByStatusOrderBySortOrderAsc(String status);

    Optional<Category> findFirstByNameIgnoreCase(String name);

    @Query(value = "WITH RECURSIVE CategoryTree AS (" +
            "  SELECT id FROM categories WHERE id = :categoryId " +
            "  UNION ALL " +
            "  SELECT c.id FROM categories c " +
            "  INNER JOIN CategoryTree ct ON c.parent_id = ct.id" +
            ") SELECT id FROM CategoryTree", nativeQuery = true)
    List<Long> findAllSubcategoryIdsRecursive(@Param("categoryId") Long categoryId);
}
