package com.waiz.ecommerce.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "redirect:/h2-console";
    }

    @GetMapping("/api")
    public String apiDocumentation() {
        return "API is running! Use endpoints:\n" +
               "- POST /api/auth/register\n" +
               "- POST /api/auth/login\n" +
               "- GET /api/books\n" +
               "- GET /api/categories\n" +
               "- POST /api/cart/add\n" +
               "- POST /api/orders/create\n" +
               "- GET /api/users/profile";
    }
}