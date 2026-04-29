package com.example.demo.dtos.users;

import jakarta.validation.constraints.Size;

public record UpdateUserDto(
        @Size(max = 50) String displayName,
        @Size(max = 300) String bio,
        @Size(max = 512) String avatarUrl
) {}
