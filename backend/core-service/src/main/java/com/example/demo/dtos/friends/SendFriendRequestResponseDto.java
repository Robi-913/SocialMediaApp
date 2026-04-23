package com.example.demo.dtos.friends;

import java.time.LocalDateTime;

public record SendFriendRequestResponseDto(
        Long requestId,
        String status,
        LocalDateTime createdAt
) {}