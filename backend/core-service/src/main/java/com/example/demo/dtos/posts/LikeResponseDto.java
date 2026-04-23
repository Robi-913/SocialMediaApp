package com.example.demo.dtos.posts;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LikeResponseDto {
    private boolean liked;
    private int likeCount;
}