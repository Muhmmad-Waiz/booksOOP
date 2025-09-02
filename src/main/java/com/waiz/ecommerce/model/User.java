package com.waiz.ecommerce.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User extends BaseEntity {
    
    private String username;
    private String email;
    private String password;
    private String firstName;
    private String lastName;

    // OOP Relationship: One User can have Many Orders
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<PurchaseOrder> orders = new ArrayList<>(); // ← Changed to PurchaseOrder

    // Constructors
    public User() {}

    public User(String username, String email, String password) {
        this.username = username;
        this.email = email;
        this.password = password;
    }

    // Getters and Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public List<PurchaseOrder> getOrders() { return orders; } // ← Changed
    public void setOrders(List<PurchaseOrder> orders) { this.orders = orders; } // ← Changed

    // Helper method
    public void addOrder(PurchaseOrder order) { // ← Changed
        orders.add(order);
        order.setUser(this);
    }
}