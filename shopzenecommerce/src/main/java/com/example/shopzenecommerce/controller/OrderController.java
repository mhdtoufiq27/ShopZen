package com.example.shopzenecommerce.controller;

import com.example.shopzenecommerce.model.Order;
import com.example.shopzenecommerce.model.User;
import com.example.shopzenecommerce.service.OrderService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/order")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/place")
    public String placeOrder(@RequestBody Order order,
                             HttpSession session) {

        User user =
                (User) session.getAttribute(
                        "loggedInUser");

        if (user != null) {

            order.setCustomerName(
                    user.getFirstName() + " " +
                            user.getLastName()
            );

            order.setEmail(
                    user.getEmail()
            );
        }

        order.setStatus("PLACED");

        orderService.saveOrder(order);

        return "Order Placed Successfully!";
    }
}