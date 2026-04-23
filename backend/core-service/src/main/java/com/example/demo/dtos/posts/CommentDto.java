package com.example.demo.dtos.posts;

import com.example.demo.dtos.shared.MinimalUserDto;
import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CommentDto {
    private Long id;
    private String content;
    private MinimalUserDto author;
    private Long postId;
    private LocalDateTime createdAt;
}
