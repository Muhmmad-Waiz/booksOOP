package com.waiz.ecommerce.service;

import com.waiz.ecommerce.model.User;
import java.util.Map;
import java.util.Optional;

public interface UserService {
    Optional<User> getUserByUsername(String username);
    User updateUser(String username, Map<String, String> updates);
}