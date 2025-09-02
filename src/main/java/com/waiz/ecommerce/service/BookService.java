package com.waiz.ecommerce.service;

import com.waiz.ecommerce.model.Book;
import java.util.List;
import java.util.Optional;

public interface BookService {
    List<Book> getAllBooks();
    Optional<Book> getBookById(Long id);
    Book saveBook(Book book);
    Book updateBook(Long id, Book bookDetails);
    void deleteBook(Long id);
    List<Book> searchBooks(String keyword);
    List<Book> getBooksByCategory(Long categoryId);
    List<Book> getBooksInStock();
    Book assignCategory(Long bookId, Long categoryId);
    Optional<Book> getBookByIsbn(String isbn);
}