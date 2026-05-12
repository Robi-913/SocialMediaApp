package com.example.demo.dtos.notifications;

import com.example.demo.entity.enums.NotificationType;
import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        NotificationType type,
        String message,
        Long referenceId,
        boolean isRead,
        LocalDateTime createdAt
) {}