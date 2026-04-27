package com.example.demo.dtos.shared;

public record MinimalUserDto(
        Long id,
        String username,
        String displayName,
        String avatarUrl
) {}