package com.example.demo.dtos.users;

import java.time.LocalDateTime;

public record UserProfileDto(
        Long id,
        String username,
        String displayName,
        String email,
        String avatarUrl,
        String bio,
        int friendCount,
        LocalDateTime createdAt
) {}
