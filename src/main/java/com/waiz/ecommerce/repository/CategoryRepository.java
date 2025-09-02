package com.waiz.ecommerce.repository;

import com.waiz.ecommerce.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Custom queries can be added here
    // Example: List<Category> findByNameContainingIgnoreCase(String name);
}