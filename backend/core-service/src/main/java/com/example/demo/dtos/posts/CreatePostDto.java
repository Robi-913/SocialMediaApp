package com.example.demo.dtos.posts;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreatePostDto(
        @NotBlank
        @Size(max = 1000)
        String content,
        String mediaUrl
) {}