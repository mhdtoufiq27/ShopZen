package com.example.shopzenecommerce.service;

import com.example.shopzenecommerce.dto.AuthResponse;
import com.example.shopzenecommerce.dto.LoginRequest;
import com.example.shopzenecommerce.dto.RegisterRequest;
import com.example.shopzenecommerce.model.User;
import com.example.shopzenecommerce.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public AuthResponse register(RegisterRequest req) {

        if (userRepository.existsByEmail(req.getEmail())) {
            return new AuthResponse(
                    false,
                    "Email already registered. Please login."
            );
        }

        if (userRepository.existsByPhone(req.getPhone())) {
            return new AuthResponse(
                    false,
                    "Phone number already registered."
            );
        }

        String hashedPassword =
                passwordEncoder.encode(req.getPassword());

        User user = new User(
                req.getFirstName(),
                req.getLastName(),
                req.getEmail(),
                req.getPhone(),
                hashedPassword
        );

        userRepository.save(user);

        return new AuthResponse(
                true,
                "Account created successfully! Please login."
        );
    }

    public AuthResponse login(@Valid LoginRequest req) {

        User user = userRepository.findByEmail(req.getEmail())
                .orElse(null);

        if (user == null) {
            return new AuthResponse(
                    false,
                    "No account found with this email."
            );
        }

        if (!passwordEncoder.matches(
                req.getPassword(),
                user.getPassword()
        )) {
            return new AuthResponse(
                    false,
                    "Incorrect password."
            );
        }

        String fullName =
                user.getFirstName() + " " + user.getLastName();

        return new AuthResponse(
                true,
                "Login successful!",
                fullName,
                user.getRole()
        );
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElse(null);
    }
}