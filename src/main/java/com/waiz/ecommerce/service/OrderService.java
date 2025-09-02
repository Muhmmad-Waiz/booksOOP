package com.waiz.ecommerce.service;

import com.waiz.ecommerce.model.*;
import com.waiz.ecommerce.repository.OrderRepository;
import com.waiz.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShoppingCartService shoppingCartService;

    @Autowired
    private BookService bookService; // Add this to get real book prices

    public PurchaseOrder createOrder(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PurchaseOrder order = new PurchaseOrder(user);
        order.setStatus("COMPLETED");
        
        // Calculate total from shopping cart
        Map<Long, Integer> cart = shoppingCartService.getCart(userId);
        double total = 0.0;
        
        for (Map.Entry<Long, Integer> entry : cart.entrySet()) {
            Long bookId = entry.getKey();
            Integer quantity = entry.getValue();
            
            // Get book details from database
            Optional<Book> optionalBook = bookService.getBookById(bookId);
            if (optionalBook.isPresent()) {
                Book book = optionalBook.get();
                OrderItem item = new OrderItem();
                item.setBook(book);
                item.setQuantity(quantity);
                item.setPrice(book.getPrice().doubleValue() * quantity);
                order.addOrderItem(item);
                total += item.getPrice();
            }
        }
        
        order.setTotalAmount(total);
        shoppingCartService.clearCart(userId);
        
        return orderRepository.save(order);
    }

    public List<PurchaseOrder> getUserOrders(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    public Optional<PurchaseOrder> getOrderById(Long orderId) {
        return orderRepository.findById(orderId);
    }

    public List<PurchaseOrder> getAllOrders() {
        return orderRepository.findAll();
    }
}