package com.example.demo.dtos.auth;

public record AuthResponse(
        String accessToken,
        UserDto user
) {}
