package com.example.demo.mapper;

import com.example.demo.dtos.chat.ConversationDto;
import com.example.demo.dtos.chat.MessageDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Conversation;
import com.example.demo.entity.Message;
import com.example.demo.entity.User;
import com.example.demo.repository.postgres.MessageRepository;
import com.example.demo.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ConversationMapper {

    private final MessageRepository messageRepo;
    private final FriendService friendService;

    public ConversationDto toConversationDto(Conversation c, Long currentUserId) {
        User participant = c.getUser1().getId().equals(currentUserId) ? c.getUser2() : c.getUser1();

        MessageDto lastMessage = messageRepo
                .findByConversationIdOrderByCreatedAtAsc(c.getId())
                .stream()
                .reduce((first, second) -> second)
                .map(this::toMessageDto)
                .orElse(null);

        int unreadCount = (int) messageRepo
                .countByConversationIdAndReadFalseAndSenderIdNot(c.getId(), currentUserId);

        return new ConversationDto(
                c.getId(),
                toMinimalUser(participant, currentUserId),
                lastMessage,
                unreadCount
        );
    }

    public MessageDto toMessageDto(Message m) {
        return new MessageDto(
                m.getId(),
                m.getContent(),
                m.getSender().getId(),
                m.getReadAt(),
                m.getCreatedAt()
        );
    }

    private MinimalUserDto toMinimalUser(User u, Long currentUserId) {
        return new MinimalUserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture(),
                friendService.getRelationshipStatus(currentUserId, u.getId())
        );
    }
}