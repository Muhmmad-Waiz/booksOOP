package com.waiz.ecommerce.controller;

import com.waiz.ecommerce.model.PurchaseOrder;
import com.waiz.ecommerce.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    private Long getUserId(Authentication authentication) {
        return ((com.waiz.ecommerce.model.User) authentication.getPrincipal()).getId();
    }

    // Create order from cart
    @PostMapping("/create")
    public ResponseEntity<PurchaseOrder> createOrder(Authentication authentication) {
        Long userId = getUserId(authentication);
        PurchaseOrder order = orderService.createOrder(userId);
        return ResponseEntity.ok(order);
    }

    // Get user orders
    @GetMapping("/my-orders")
    public ResponseEntity<List<PurchaseOrder>> getUserOrders(Authentication authentication) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(orderService.getUserOrders(userId));
    }

    // Get order by ID
    @GetMapping("/{orderId}")
    public ResponseEntity<PurchaseOrder> getOrderById(@PathVariable Long orderId) {
        return orderService.getOrderById(orderId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Get all orders (admin)
    @GetMapping("/all")
    public ResponseEntity<List<PurchaseOrder>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }
}