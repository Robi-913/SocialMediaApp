package com.example.demo.dtos.auth;

import com.example.demo.entity.enums.Role;

import java.time.LocalDateTime;

public record UserDto(
        Long id,
        String username,
        String displayName,
        String avatarUrl,
        String bio,
        Role role,
        boolean validated,
        LocalDateTime createdAt
) {}
