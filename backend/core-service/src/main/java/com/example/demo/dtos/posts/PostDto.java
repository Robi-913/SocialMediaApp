package com.example.demo.dtos.posts;

import com.example.demo.dtos.shared.MinimalUserDto;
import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PostDto {
    private Long id;
    private String content;
    private String mediaUrl;
    private MinimalUserDto author;
    private int likeCount;
    private int commentCount;
    private boolean isLiked;
    private LocalDateTime createdAt;
}