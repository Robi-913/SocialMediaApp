package com.example.demo.dtos.chat;

import java.time.LocalDateTime;

public record MessageDto(
        Long id,
        String content,
        Long senderId,
        LocalDateTime readAt,
        LocalDateTime createdAt
) {}