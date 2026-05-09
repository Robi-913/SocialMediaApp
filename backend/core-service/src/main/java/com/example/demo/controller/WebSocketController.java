package com.example.demo.controller;

import com.example.demo.dtos.chat.MessageDto;
import com.example.demo.dtos.chat.SendMessageDto;
import com.example.demo.entity.Conversation;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.repository.postgres.ConversationRepository;
import com.example.demo.service.ConversationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Slf4j
@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final ConversationService conversationService;
    private final ConversationRepository conversationRepo;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat/{conversationId}")
    public void sendMessage(
            @DestinationVariable Long conversationId,
            @Payload @Valid SendMessageDto dto,
            Principal principal) {

        Long senderId = extractUserId(principal);
        log.info("WebSocket message from user {} in conversation {}", senderId, conversationId);

        Conversation c = conversationRepo.findById(conversationId)
                .orElseThrow(() -> new NotFoundException("Conversation not found"));

        if (!c.getUser1().getId().equals(senderId) && !c.getUser2().getId().equals(senderId)) {
            log.warn("User {} tried to send message in conversation {} without access", senderId, conversationId);
            return;
        }

        MessageDto message = conversationService.sendMessage(conversationId, senderId, dto);

        Long receiverId = c.getUser1().getId().equals(senderId)
                ? c.getUser2().getId()
                : c.getUser1().getId();

        messagingTemplate.convertAndSendToUser(
                String.valueOf(receiverId),
                "/queue/messages",
                message
        );

        messagingTemplate.convertAndSendToUser(
                String.valueOf(senderId),
                "/queue/messages",
                message
        );
    }

    private Long extractUserId(Principal principal) {
        if (principal instanceof JwtAuthenticationToken jwtAuth) {
            return Long.valueOf(jwtAuth.getToken().getSubject());
        }
        throw new RuntimeException("Cannot extract user id from principal");
    }
}