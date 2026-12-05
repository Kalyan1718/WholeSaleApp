package com.harinifoods.wholesale.modules.catalog.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.harinifoods.wholesale.common.exception.BadRequestException;
import com.harinifoods.wholesale.common.exception.ResourceNotFoundException;
import com.harinifoods.wholesale.modules.catalog.dto.CategoryCreateRequest;
import com.harinifoods.wholesale.modules.catalog.dto.CategoryDto;
import com.harinifoods.wholesale.modules.catalog.dto.CategoryTreeDto;
import com.harinifoods.wholesale.modules.catalog.model.Category;
import com.harinifoods.wholesale.modules.catalog.repo.CategoryRepository;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryTreeDto> getCategoryTree() {
        List<Category> roots = categoryRepository.findByParentIsNullOrderBySortOrderAsc();
        return roots.stream()
                .filter(c -> "Active".equalsIgnoreCase(c.getStatus()))
                .map(this::mapToTreeDto)
                .collect(Collectors.toList());
    }

    public List<CategoryDto> getRootCategories() {
        return categoryRepository.findByParentIsNullOrderBySortOrderAsc().stream()
                .filter(c -> "Active".equalsIgnoreCase(c.getStatus()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<CategoryDto> getSubcategories(Long parentId) {
        if (!categoryRepository.existsById(parentId)) {
            throw new ResourceNotFoundException("Parent category not found with ID: " + parentId);
        }
        return categoryRepository.findByParentIdOrderBySortOrderAsc(parentId).stream()
                .filter(c -> "Active".equalsIgnoreCase(c.getStatus()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public CategoryDto getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        return mapToDto(category);
    }

    public List<Long> getAllDescendantCategoryIds(Long categoryId) {
        return categoryRepository.findAllSubcategoryIdsRecursive(categoryId);
    }

    @Transactional
    public CategoryDto createCategory(CategoryCreateRequest request) {
        Category parent = null;
        if (request.getParentId() != null) {
            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with ID: " + request.getParentId()));
        }

        Category category = Category.builder()
                .parent(parent)
                .name(request.getName().trim())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .status("Active")
                .build();

        Category saved = categoryRepository.save(category);
        return mapToDto(saved);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryCreateRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));

        if (request.getParentId() != null) {
            if (request.getParentId().equals(id)) {
                throw new BadRequestException("Category cannot be its own parent");
            }
            Category parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with ID: " + request.getParentId()));
            category.setParent(parent);
        } else {
            category.setParent(null);
        }

        category.setName(request.getName().trim());
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        if (request.getSortOrder() != null) {
            category.setSortOrder(request.getSortOrder());
        }

        Category updated = categoryRepository.save(category);
        return mapToDto(updated);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        category.setStatus("Inactive");
        categoryRepository.save(category);
    }

    private CategoryTreeDto mapToTreeDto(Category category) {
        List<CategoryTreeDto> subs = category.getSubcategories() == null ? List.of() :
                category.getSubcategories().stream()
                        .filter(s -> "Active".equalsIgnoreCase(s.getStatus()))
                        .map(this::mapToTreeDto)
                        .collect(Collectors.toList());

        return CategoryTreeDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .imageUrl(category.getImageUrl())
                .sortOrder(category.getSortOrder())
                .subcategories(subs)
                .build();
    }

    private CategoryDto mapToDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .parentId(category.getParent() != null ? category.getParent().getId() : null)
                .parentName(category.getParent() != null ? category.getParent().getName() : null)
                .name(category.getName())
                .description(category.getDescription())
                .imageUrl(category.getImageUrl())
                .sortOrder(category.getSortOrder())
                .status(category.getStatus())
                .build();
    }
}
