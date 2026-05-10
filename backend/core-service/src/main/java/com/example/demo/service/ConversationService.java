package com.example.demo.service;

import com.example.demo.dtos.chat.*;
import com.example.demo.entity.Conversation;
import com.example.demo.entity.Message;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.RelationshipStatus;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.mapper.ConversationMapper;
import com.example.demo.repository.postgres.ConversationRepository;
import com.example.demo.repository.postgres.MessageRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationService {

    private final ConversationRepository conversationRepo;
    private final MessageRepository messageRepo;
    private final UserRepository userRepo;
    private final ConversationMapper conversationMapper;
    private final FriendService friendService;



    // GET /conversations
    public List<ConversationDto> getConversations(Long userId) {
        log.info("Fetching conversations for user {}", userId);
        return conversationRepo.findAllByUserId(userId)
                .stream()
                .map(c -> conversationMapper.toConversationDto(c, userId))
                .toList();
    }

    // POST /conversations
    @Transactional
    public ConversationDto createOrGet(Long userId, Long participantId) {
        log.info("User {} creating/getting conversation with {}", userId, participantId);

        // participant trebuie sa fie prieten
        if (friendService.getRelationshipStatus(userId, participantId) != RelationshipStatus.FRIEND)
            throw new UnauthorizedException("You can only chat with friends");

        // returnam conversatia existenta daca exista
        return conversationRepo.findByUsers(userId, participantId)
                .map(c -> conversationMapper.toConversationDto(c, userId))
                .orElseGet(() -> {
                    User user = userRepo.findById(userId)
                            .orElseThrow(() -> new NotFoundException("User not found"));
                    User participant = userRepo.findById(participantId)
                            .orElseThrow(() -> new NotFoundException("Participant not found"));

                    Conversation c = conversationRepo.save(Conversation.builder()
                            .user1(user)
                            .user2(participant)
                            .build());

                    log.info("Created new conversation {} between {} and {}", c.getId(), userId, participantId);
                    return conversationMapper.toConversationDto(c, userId);
                });
    }

    // GET /conversations/:id/messages
    public List<MessageDto> getMessages(Long conversationId, Long currentUserId) {
        log.info("Fetching messages for conversation {}", conversationId);
        Conversation c = conversationRepo.findById(conversationId)
                .orElseThrow(() -> new NotFoundException("Conversation not found"));

        // verifica ca userul face parte din conversatie
        if (!c.getUser1().getId().equals(currentUserId) && !c.getUser2().getId().equals(currentUserId))
            throw new UnauthorizedException("Not part of this conversation");

        return messageRepo.findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream()
                .map(conversationMapper::toMessageDto)
                .toList();
    }

    // POST /conversations/:id/messages
    @Transactional
    public MessageDto sendMessage(Long conversationId, Long senderId, SendMessageDto dto) {
        log.info("User {} sending message in conversation {}", senderId, conversationId);
        Conversation c = conversationRepo.findById(conversationId)
                .orElseThrow(() -> new NotFoundException("Conversation not found"));

        if (!c.getUser1().getId().equals(senderId) && !c.getUser2().getId().equals(senderId))
            throw new UnauthorizedException("Not part of this conversation");

        User sender = userRepo.findById(senderId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        Message message = messageRepo.save(Message.builder()
                .conversation(c)
                .sender(sender)
                .content(dto.content())
                .build());

        return conversationMapper.toMessageDto(message);
    }

    // PUT /conversations/:id/read
    @Transactional
    public void markAsRead(Long conversationId, Long userId) {
        log.info("User {} marking conversation {} as read", userId, conversationId);
        messageRepo.findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream()
                .filter(m -> !m.getSender().getId().equals(userId) && !m.isRead())
                .forEach(m -> {
                    m.setRead(true);
                    m.setReadAt(LocalDateTime.now());
                });
    }

    // helper method for creating conversations between all users - one time migration
    @Transactional
    public void initAllConversations() {
        log.info("Initializing conversations for all users");
        List<User> allUsers = userRepo.findAll();

        for (int i = 0; i < allUsers.size(); i++) {
            for (int j = i + 1; j < allUsers.size(); j++) {
                User u1 = allUsers.get(i);
                User u2 = allUsers.get(j);
                conversationRepo.findByUsers(u1.getId(), u2.getId())
                        .orElseGet(() -> {
                            log.info("Creating conversation between {} and {}", u1.getId(), u2.getId());
                            return conversationRepo.save(Conversation.builder()
                                    .user1(u1)
                                    .user2(u2)
                                    .build());
                        });
            }
        }
        log.info("All conversations initialized");
    }

}