package com.example.demo.dtos.chat;

import com.example.demo.dtos.shared.MinimalUserDto;
import java.time.LocalDateTime;

public record ConversationDto(
        Long id,
        MinimalUserDto participant,
        MessageDto lastMessage,
        int unreadCount
) {}