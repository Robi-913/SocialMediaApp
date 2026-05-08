package com.example.demo.controller;

import com.example.demo.dtos.feed.FeedResponseDto;
import com.example.demo.entity.enums.FeedMode;
import com.example.demo.service.FeedService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/feed")
@RequiredArgsConstructor
public class FeedController {

    private final FeedService feedService;

    // GET /feed
    @GetMapping
    public ResponseEntity<FeedResponseDto> getFeed(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "combined") String mode) {
        Long userId = Long.valueOf(jwt.getSubject());
        FeedMode feedMode = FeedMode.valueOf(mode.toUpperCase());
        return ResponseEntity.ok(feedService.getFeed(userId, page, limit, feedMode));
    }
}