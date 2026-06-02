package com.example.shopzenecommerce.controller;

import com.example.shopzenecommerce.dto.AuthResponse;
import com.example.shopzenecommerce.dto.LoginRequest;
import com.example.shopzenecommerce.dto.RegisterRequest;
import com.example.shopzenecommerce.model.User;
import com.example.shopzenecommerce.service.AuthService;

import jakarta.servlet.http.HttpSession;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class AuthPageController {

    @Autowired
    private AuthService authService;

    @PostMapping("/do-register")
    public String register(RegisterRequest request) {

        AuthResponse response = authService.register(request);

        if (response.isSuccess()) {
            return "redirect:/login";
        }

        return "redirect:/register";
    }

    @PostMapping("/do-login")
    public String login(LoginRequest request,
                        HttpSession session) {

        AuthResponse response = authService.login(request);

        if (response.isSuccess()) {

            User user =
                    authService.getUserByEmail(
                            request.getEmail());

            session.setAttribute(
                    "loggedInUser",
                    user
            );

            return "redirect:/";
        }

        return "redirect:/login";
    }
}