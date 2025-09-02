package com.waiz.ecommerce.service;

import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class ShoppingCartService {
    
    private final Map<Long, Map<Long, Integer>> userCarts = new HashMap<>(); // userId -> (bookId -> quantity)

    public void addToCart(Long userId, Long bookId, Integer quantity) {
        userCarts.computeIfAbsent(userId, k -> new HashMap<>())
                .merge(bookId, quantity, Integer::sum);
    }

    public void removeFromCart(Long userId, Long bookId) {
        Map<Long, Integer> userCart = userCarts.get(userId);
        if (userCart != null) {
            userCart.remove(bookId);
            if (userCart.isEmpty()) {
                userCarts.remove(userId);
            }
        }
    }

    public void updateQuantity(Long userId, Long bookId, Integer quantity) {
        Map<Long, Integer> userCart = userCarts.get(userId);
        if (userCart != null && userCart.containsKey(bookId)) {
            if (quantity <= 0) {
                removeFromCart(userId, bookId);
            } else {
                userCart.put(bookId, quantity);
            }
        }
    }

    public Map<Long, Integer> getCart(Long userId) {
        return userCarts.getOrDefault(userId, new HashMap<>());
    }

    public void clearCart(Long userId) {
        userCarts.remove(userId);
    }

    public int getCartItemCount(Long userId) {
        return userCarts.getOrDefault(userId, new HashMap<>()).values()
                .stream().mapToInt(Integer::intValue).sum();
    }
}