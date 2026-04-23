package com.example.demo.dtos.feed;

import com.example.demo.dtos.posts.PostDto;
import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FeedResponseDto {
    private List<PostDto> data;
    private int total;
    private String nextCursor;
}
