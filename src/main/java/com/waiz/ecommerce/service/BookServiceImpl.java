package com.waiz.ecommerce.service;

import com.waiz.ecommerce.model.Book;
import com.waiz.ecommerce.repository.BookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class BookServiceImpl implements BookService {

    @Autowired
    private BookRepository bookRepository;

    @Override
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    @Override
    public Optional<Book> getBookById(Long id) {
        return bookRepository.findById(id);
    }

    @Override
    public Book saveBook(Book book) {
        // Check if ISBN already exists
        if (book.getIsbn() != null && !book.getIsbn().trim().isEmpty()) {
            Optional<Book> existingBook = bookRepository.findByIsbn(book.getIsbn());
            if (existingBook.isPresent() && (book.getId() == null || !existingBook.get().getId().equals(book.getId()))) {
                throw new RuntimeException("Book with ISBN " + book.getIsbn() + " already exists");
            }
        }
        return bookRepository.save(book);
    }

    @Override
    public Book updateBook(Long id, Book bookDetails) {
        Optional<Book> optionalBook = bookRepository.findById(id);
        
        if (optionalBook.isPresent()) {
            Book existingBook = optionalBook.get();
            
            // Update only the fields that are provided in the request
            if (bookDetails.getTitle() != null) {
                existingBook.setTitle(bookDetails.getTitle());
            }
            if (bookDetails.getAuthor() != null) {
                existingBook.setAuthor(bookDetails.getAuthor());
            }
            if (bookDetails.getIsbn() != null) {
                // Check if ISBN already exists for another book
                if (!existingBook.getIsbn().equals(bookDetails.getIsbn())) {
                    Optional<Book> bookWithSameIsbn = bookRepository.findByIsbn(bookDetails.getIsbn());
                    if (bookWithSameIsbn.isPresent() && !bookWithSameIsbn.get().getId().equals(id)) {
                        throw new RuntimeException("ISBN already exists for another book");
                    }
                }
                existingBook.setIsbn(bookDetails.getIsbn());
            }
            if (bookDetails.getPrice() != null) {
                existingBook.setPrice(bookDetails.getPrice());
            }
            if (bookDetails.getStockQuantity() != null) {
                existingBook.setStockQuantity(bookDetails.getStockQuantity());
            }
            if (bookDetails.getCategory() != null) {
                existingBook.setCategory(bookDetails.getCategory());
            }
            
            return bookRepository.save(existingBook);
        }
        throw new RuntimeException("Book not found with id: " + id);
    }

    @Override
    public void deleteBook(Long id) {
        if (bookRepository.existsById(id)) {
            bookRepository.deleteById(id);
        } else {
            throw new RuntimeException("Book not found with id: " + id);
        }
    }

    @Override
    public List<Book> searchBooks(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return bookRepository.findAll();
        }
        return bookRepository.searchBooks(keyword.trim());
    }

    @Override
    public List<Book> getBooksByCategory(Long categoryId) {
        return bookRepository.findByCategoryId(categoryId);
    }

    @Override
    public List<Book> getBooksInStock() {
        return bookRepository.findByStockQuantityGreaterThan(0);
    }

    @Override
    public Book assignCategory(Long bookId, Long categoryId) {
        // This will be implemented when we have CategoryService
        Optional<Book> book = bookRepository.findById(bookId);
        if (book.isPresent()) {
            // For now, just return the book - we'll implement category assignment later
            return book.get();
        }
        throw new RuntimeException("Book not found with id: " + bookId);
    }

    @Override
    public Optional<Book> getBookByIsbn(String isbn) {
        return bookRepository.findByIsbn(isbn);
    }
}