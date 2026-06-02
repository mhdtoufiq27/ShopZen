package com.example.shopzenecommerce.repository;

import com.example.shopzenecommerce.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
}