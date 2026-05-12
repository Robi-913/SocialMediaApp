package com.example.demo.controller;

import com.example.demo.dtos.notifications.NotificationDto;
import com.example.demo.dtos.notifications.NotificationResponseDto;
import com.example.demo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // GET /notifications
    @GetMapping
    public ResponseEntity<NotificationResponseDto> getNotifications(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(notificationService.getNotifications(userId(jwt), page, limit));
    }

    // PUT /notifications/read - mark all as read
    @PutMapping("/read")
    public ResponseEntity<Map<String, String>> markAllAsRead(
            @AuthenticationPrincipal Jwt jwt) {
        notificationService.markAllAsRead(userId(jwt));
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    // PUT /notifications/:notificationId/read - mark one as read
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<NotificationDto> markAsRead(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long notificationId) {
        return ResponseEntity.ok(notificationService.markAsRead(notificationId, userId(jwt)));
    }
}