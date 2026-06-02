package com.example.shopzenecommerce.dto;

public class AuthResponse {

    private boolean success;
    private String message;
    private String userName;
    private String role;

    // Constructor – for error / register success
    public AuthResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }

    // Constructor – for login success
    public AuthResponse(boolean success, String message,
                        String userName, String role) {
        this.success  = success;
        this.message  = message;
        this.userName = userName;
        this.role     = role;
    }

    // Getters & Setters
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}