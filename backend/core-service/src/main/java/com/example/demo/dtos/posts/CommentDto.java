package com.example.demo.dtos.posts;

import com.example.demo.dtos.shared.MinimalUserDto;
import java.time.LocalDateTime;

public record CommentDto(
        Long id,
        String content,
        MinimalUserDto author,
        Long postId,
        LocalDateTime createdAt
) {}