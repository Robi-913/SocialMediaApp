package com.example.demo.dtos.feed;

import com.example.demo.dtos.posts.PostDto;
import java.util.List;

public record FeedResponseDto(
        List<PostDto> data,
        int total,
        String nextCursor
) {}