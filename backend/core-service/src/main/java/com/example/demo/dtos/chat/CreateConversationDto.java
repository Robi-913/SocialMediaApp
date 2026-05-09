package com.example.demo.dtos.chat;

import jakarta.validation.constraints.NotNull;

public record CreateConversationDto(
        @NotNull Long participantId
) {}