package com.example.demo.controller;

import com.example.demo.dtos.chat.*;
import com.example.demo.service.ConversationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // GET /conversations
    @GetMapping
    public ResponseEntity<List<ConversationDto>> getConversations(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(conversationService.getConversations(userId(jwt)));
    }

    // POST /conversations
    @PostMapping
    public ResponseEntity<ConversationDto> createOrGet(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateConversationDto dto) {
        return ResponseEntity.ok(conversationService.createOrGet(userId(jwt), dto.participantId()));
    }

    // GET /conversations/:id/messages
    @GetMapping("/{conversationId}/messages")
    public ResponseEntity<List<MessageDto>> getMessages(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long conversationId) {
        return ResponseEntity.ok(conversationService.getMessages(conversationId, userId(jwt)));
    }

    // POST /conversations/:id/messages
    @PostMapping("/{conversationId}/messages")
    public ResponseEntity<MessageDto> sendMessage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long conversationId,
            @Valid @RequestBody SendMessageDto dto) {
        return ResponseEntity.ok(conversationService.sendMessage(conversationId, userId(jwt), dto));
    }

    // PUT /conversations/:id/read
    @PutMapping("/{conversationId}/read")
    public ResponseEntity<Void> markAsRead(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long conversationId) {
        conversationService.markAsRead(conversationId, userId(jwt));
        return ResponseEntity.noContent().build();
    }

    // POST /conversations/init-all - admin only, one time migration
    @PostMapping("/init-all")
    public ResponseEntity<Void> initAllConversations() {
        conversationService.initAllConversations();
        return ResponseEntity.ok().build();
    }
}