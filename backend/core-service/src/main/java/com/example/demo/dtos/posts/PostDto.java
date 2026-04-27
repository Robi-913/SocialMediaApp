package com.example.demo.dtos.posts;

import com.example.demo.dtos.shared.MinimalUserDto;
import java.time.LocalDateTime;

public record PostDto(
        Long id,
        String content,
        String mediaUrl,
        MinimalUserDto author,
        int likeCount,
        int commentCount,
        boolean isLiked,
        LocalDateTime createdAt
) {}