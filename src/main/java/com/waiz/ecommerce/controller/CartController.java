package com.waiz.ecommerce.controller;

import com.waiz.ecommerce.service.ShoppingCartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private ShoppingCartService shoppingCartService;

    private Long getUserId(Authentication authentication) {
        return ((com.waiz.ecommerce.model.User) authentication.getPrincipal()).getId();
    }

    // Add to cart
    @PostMapping("/add")
    public ResponseEntity<String> addToCart(
            Authentication authentication,
            @RequestParam Long bookId,
            @RequestParam(defaultValue = "1") Integer quantity) {
        
        Long userId = getUserId(authentication);
        shoppingCartService.addToCart(userId, bookId, quantity);
        return ResponseEntity.ok("Item added to cart");
    }

    // Get cart
    @GetMapping
    public ResponseEntity<Map<Long, Integer>> getCart(Authentication authentication) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(shoppingCartService.getCart(userId));
    }

    // Update quantity
    @PutMapping("/update")
    public ResponseEntity<String> updateQuantity(
            Authentication authentication,
            @RequestParam Long bookId,
            @RequestParam Integer quantity) {
        
        Long userId = getUserId(authentication);
        shoppingCartService.updateQuantity(userId, bookId, quantity);
        return ResponseEntity.ok("Cart updated");
    }

    // Remove from cart
    @DeleteMapping("/remove")
    public ResponseEntity<String> removeFromCart(
            Authentication authentication,
            @RequestParam Long bookId) {
        
        Long userId = getUserId(authentication);
        shoppingCartService.removeFromCart(userId, bookId);
        return ResponseEntity.ok("Item removed from cart");
    }

    // Clear cart
    @DeleteMapping("/clear")
    public ResponseEntity<String> clearCart(Authentication authentication) {
        Long userId = getUserId(authentication);
        shoppingCartService.clearCart(userId);
        return ResponseEntity.ok("Cart cleared");
    }
}