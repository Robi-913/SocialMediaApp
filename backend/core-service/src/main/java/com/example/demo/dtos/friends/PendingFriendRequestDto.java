package com.example.demo.dtos.friends;

import com.example.demo.dtos.shared.MinimalUserDto;
import java.time.LocalDateTime;

public record PendingFriendRequestDto(
        Long requestId,
        MinimalUserDto fromUser,
        LocalDateTime createdAt
) {}