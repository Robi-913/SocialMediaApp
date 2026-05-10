package com.example.demo.dtos.shared;

import com.example.demo.entity.enums.RelationshipStatus;

public record MinimalUserDto(
        Long id,
        String username,
        String displayName,
        String avatarUrl,
        RelationshipStatus friendStatus
) {}