package com.example.demo.service;

import com.example.demo.dtos.notifications.NotificationDto;
import com.example.demo.dtos.notifications.NotificationResponseDto;
import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.NotificationType;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.mapper.NotificationMapper;
import com.example.demo.repository.postgres.NotificationRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepo;
    private final UserRepository userRepo;
    private final NotificationMapper notificationMapper;


    // GET /notifications
    public NotificationResponseDto getNotifications(Long userId, int page, int limit) {
        log.info("Fetching notifications for user {}", userId);
        if (page < 1) page = 1;
        if (limit < 1) limit = 20;
        PageRequest pageable = PageRequest.of(page - 1, limit);

        List<NotificationDto> data = notificationRepo
                .findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .stream()
                .map(notificationMapper::toDto)
                .toList();

        long total = notificationRepo.countByUserId(userId);
        long unreadCount = notificationRepo.countByUserIdAndReadFalse(userId);

        return new NotificationResponseDto(data, total, unreadCount);
    }

    // PUT /notifications/read - mark all as read
    @Transactional
    public void markAllAsRead(Long userId) {
        log.info("Marking all notifications as read for user {}", userId);
        notificationRepo.markAllAsRead(userId);
    }

    // PUT /notifications/:id/read - mark one as read
    @Transactional
    public NotificationDto markAsRead(Long notificationId, Long userId) {
        log.info("Marking notification {} as read for user {}", notificationId, userId);
        Notification n = notificationRepo.findById(notificationId)
                .orElseThrow(() -> new NotFoundException("Notification not found"));

        if (!n.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not authorized");

        n.setRead(true);
        notificationRepo.save(n);
        return notificationMapper.toDto(n);
    }

    // helper - creeaza notificare
    @Transactional
    public void createNotification(Long userId, Long actorId, NotificationType type, Long referenceId) {
        log.info("Creating {} notification for user {}", type, userId);

        User actor = userRepo.findById(actorId)
                .orElseThrow(() -> new NotFoundException("User not found"));
        String actorName = actor.getFirstName() + " " + actor.getLastName();

        String message = switch (type) {
            case LIKE -> actorName + " liked your post";
            case COMMENT -> actorName + " commented on your post";
            case FRIEND_REQUEST -> actorName + " sent you a friend request";
            case FRIEND_ACCEPTED -> actorName + " accepted your friend request";
        };

        User user = userRepo.getReferenceById(userId);
        notificationRepo.save(Notification.builder()
                .user(user)
                .type(type)
                .message(message)
                .referenceId(referenceId)
                .build());
    }

}