package com.waiz.ecommerce.repository;

import com.waiz.ecommerce.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByTitleContainingIgnoreCase(String title);
    List<Book> findByAuthorContainingIgnoreCase(String author);
    
    // Search by both title and author
    List<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String title, String author);
    
    // Find books by category
    List<Book> findByCategoryId(Long categoryId);
    
    // Find books in stock (quantity > 0)
    List<Book> findByStockQuantityGreaterThan(Integer quantity);
    
    // Custom search query
    @Query("SELECT b FROM Book b WHERE LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(b.author) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Book> searchBooks(@Param("keyword") String keyword);
    
    // Find by ISBN
    Optional<Book> findByIsbn(String isbn);
}