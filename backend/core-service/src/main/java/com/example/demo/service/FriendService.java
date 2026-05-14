package com.example.demo.service;

import com.example.demo.dtos.friends.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.Friend;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.FriendStatus;
import com.example.demo.entity.enums.NotificationType;
import com.example.demo.entity.enums.RelationshipStatus;
import com.example.demo.entity.neo4j.UserNode;
import com.example.demo.exceptions.ConflictException;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.mapper.FriendMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.FriendRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendRepository friendRepo;
    private final UserNodeRepository userNodeRepo;
    private final UserRepository userRepo;
    private final FriendMapper friendMapper;
    private final NotificationService notificationService;

    // POST /friends/request/:targetUserId
    @Transactional
    public SendFriendRequestResponseDto sendRequest(Long requesterId, Long targetUserId) {
        log.info("User {} sending friend request to {}", requesterId, targetUserId);

        if (requesterId.equals(targetUserId))
            throw new IllegalArgumentException("Cannot send friend request to yourself");

        if (friendRepo.existsByRequesterIdAndReceiverIdAndStatus(requesterId, targetUserId, FriendStatus.PENDING))
            throw new ConflictException("Friend request already sent");

        Friend f = Friend.builder()
                .requester(User.builder().id(requesterId).build())
                .receiver(User.builder().id(targetUserId).build())
                .status(FriendStatus.PENDING)
                .build();

        friendRepo.save(f);
        log.info("Friend request created with id {}", f.getId());

        notificationService.createNotification(targetUserId, requesterId, NotificationType.FRIEND_REQUEST, f.getId());

        return friendMapper.toSendResponse(f);
    }

    // PUT /friends/request/:requestId
    @Transactional
    public FriendActionResponseDto handleRequest(Long requestId, Long currentUserId,
                                                 FriendActionDto.FriendAction action) {
        log.info("User {} performing {} on friend request {}", currentUserId, action, requestId);

        Friend f = friendRepo.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Friend request not found"));

        if (f.getRequester().getId().equals(currentUserId))
            throw new UnauthorizedException("Use DELETE /friends/request/{requestId} to cancel your own request");

        if (!f.getReceiver().getId().equals(currentUserId))
            throw new UnauthorizedException("Not authorized");

        if (action == FriendActionDto.FriendAction.ACCEPT) {
            f.setStatus(FriendStatus.ACCEPTED);

            UserNode requester = userNodeRepo.findById(f.getRequester().getId())
                    .orElseThrow(() -> new NotFoundException("User node not found"));
            UserNode receiver = userNodeRepo.findById(currentUserId)
                    .orElseThrow(() -> new NotFoundException("User node not found"));

            requester.getFriends().add(receiver);
            userNodeRepo.save(requester);

            notificationService.createNotification(f.getRequester().getId(), currentUserId, NotificationType.FRIEND_ACCEPTED, f.getId());

            log.info("Friendship established between {} and {}", f.getRequester().getId(), currentUserId);
            return new FriendActionResponseDto("accepted");
        } else {
            f.setStatus(FriendStatus.REJECTED);
            log.info("Friend request {} declined by user {}", requestId, currentUserId);
            return new FriendActionResponseDto("declined");
        }
    }

    // GET /friends/requests
    public PagedResponseDto<PendingFriendRequestDto> getPendingRequests(Long userId, int page, int limit) {
        log.info("Fetching pending friend requests for user {}", userId);

        List<PendingFriendRequestDto> data = friendRepo
                .findByReceiverIdAndStatus(userId, FriendStatus.PENDING)
                .stream()
                .map(friendMapper::toPendingDto)
                .toList();

        return new PagedResponseDto<>(data, data.size(), page, limit);
    }

    // GET /friends
    public PagedResponseDto<MinimalUserDto> getFriends(Long userId, int page, int limit) {
        log.info("Fetching friends list for user {}", userId);

        List<MinimalUserDto> data = friendRepo.findAcceptedFriendsWithUsers(userId, FriendStatus.ACCEPTED)
                .stream()
                .map(f -> {
                    User friend = f.getRequester().getId().equals(userId)
                            ? f.getReceiver()
                            : f.getRequester();
                    return new MinimalUserDto(
                            friend.getId(),
                            friend.getUsername(),
                            friend.getDisplayName(),
                            friend.getProfilePicture(),
                            RelationshipStatus.FRIEND
                    );
                })
                .toList();

        return new PagedResponseDto<>(data, data.size(), page, limit);
    }

    // DELETE /friends/:friendUserId
    @Transactional
    public void unfriend(Long userId, Long friendUserId) {
        log.info("User {} unfriending user {}", userId, friendUserId);

        Friend f = friendRepo.findByRequesterIdAndReceiverId(userId, friendUserId)
                .or(() -> friendRepo.findByRequesterIdAndReceiverId(friendUserId, userId))
                .orElseThrow(() -> new NotFoundException("Friendship not found"));

        friendRepo.delete(f);

        userNodeRepo.findById(userId).ifPresent(u -> {
            u.getFriends().removeIf(n -> n.getId().equals(friendUserId));
            userNodeRepo.save(u);
            log.info("Friendship removed from Neo4j between {} and {}", userId, friendUserId);
        });
    }

    // GET /friends/suggestions
    public PagedResponseDto<FriendSuggestionDto> getSuggestions(Long userId, int limit) {
        log.info("Fetching friend suggestions for user {}", userId);

        List<UserNode> recommendations = userNodeRepo.findFriendRecommendations(userId);

        if (recommendations.isEmpty()) {
            log.info("No mutual friends found for user {}, falling back to random users", userId);
            recommendations = userNodeRepo.findRandomUsers(userId, limit);
        }

        List<Long> ids = recommendations.stream()
                .limit(limit)
                .map(UserNode::getId)
                .toList();

        Map<Long, String> avatarMap = userRepo.findAllById(ids).stream()
                .collect(Collectors.toMap(User::getId, u -> u.getProfilePicture() != null ? u.getProfilePicture() : ""));

        List<FriendSuggestionDto> data = recommendations.stream()
                .limit(limit)
                .map(n -> new FriendSuggestionDto(
                        new MinimalUserDto(
                                n.getId(),
                                n.getUsername(),
                                n.getFirstName() + " " + n.getLastName(),
                                avatarMap.getOrDefault(n.getId(), n.getAvatarUrl() != null ? n.getAvatarUrl() : ""),
                                getRelationshipStatus(userId, n.getId())
                        ), 0))
                .toList();

        return new PagedResponseDto<>(data, data.size(), 1, limit);
    }

    @Transactional
    public void cancelRequest(Long requestId, Long currentUserId) {
        log.info("User {} canceling friend request {}", currentUserId, requestId);
        Friend f = friendRepo.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Friend request not found"));
        if (!f.getRequester().getId().equals(currentUserId))
            throw new UnauthorizedException("Not authorized");
        if (f.getStatus() != FriendStatus.PENDING)
            throw new ConflictException("Only pending friend requests can be canceled; use unfriend for accepted friendships");
        friendRepo.delete(f);
    }

    // called from auth service on register
    @Transactional
    public void createUserNode(Long id, String email, String username, String firstName, String lastName,
                               String avatarUrl) {
        log.info("Creating Neo4j node for user {}", id);

        if (id == null || email == null || username == null) {
            log.error("Null value detected: id={}, email={}, username={}", id, email, username);
            throw new IllegalArgumentException("User id, email, and username must not be null");
        }

        UserNode node = UserNode.builder()
                .id(id)
                .email(email)
                .username(username)
                .firstName(firstName)
                .lastName(lastName)
                .avatarUrl(avatarUrl)
                .build();
        if (node.getFriends() == null) {
            node.setFriends(new java.util.ArrayList<>());
        }

        userNodeRepo.save(node);
        log.info("Neo4j node created for user {}", id);
    }

    // helper - returneaza statusul relatiei dintre 2 useri
    public RelationshipStatus getRelationshipStatus(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) return RelationshipStatus.NOT_FRIEND;

        return friendRepo.findByRequesterIdAndReceiverId(currentUserId, targetUserId)
                .or(() -> friendRepo.findByRequesterIdAndReceiverId(targetUserId, currentUserId))
                .map(f -> switch (f.getStatus()) {
                    case ACCEPTED -> RelationshipStatus.FRIEND;
                    case PENDING -> RelationshipStatus.PENDING;
                    default -> RelationshipStatus.NOT_FRIEND;
                })
                .orElse(RelationshipStatus.NOT_FRIEND);
    }
}