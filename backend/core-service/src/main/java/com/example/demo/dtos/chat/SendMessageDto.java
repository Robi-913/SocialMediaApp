package com.example.demo.dtos.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SendMessageDto(
        @NotBlank @Size(max = 2000) String content
) {}