package com.example.demo.dtos.notifications;

import java.util.List;

public record NotificationResponseDto(
        List<NotificationDto> data,
        long total,
        long unreadCount
) {}