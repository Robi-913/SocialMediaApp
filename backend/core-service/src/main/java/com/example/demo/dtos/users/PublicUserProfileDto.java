package com.example.demo.dtos.users;

public record PublicUserProfileDto(
        Long id,
        String username,
        String displayName,
        String avatarUrl,
        String bio,
        int friendCount,
        boolean isFriend
) {}
