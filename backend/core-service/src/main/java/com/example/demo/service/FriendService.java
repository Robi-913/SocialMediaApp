package com.example.demo.service;

import com.example.demo.dtos.friends.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.Friend;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.FriendStatus;
import com.example.demo.entity.neo4j.UserNode;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.FriendRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendRepository friendRepo;
    private final UserNodeRepository userNodeRepo;

    // POST /friends/request/:targetUserId
    @Transactional
    public SendFriendRequestResponseDto sendRequest(Long requesterId, Long targetUserId) {
        if (requesterId.equals(targetUserId))
            throw new IllegalArgumentException("Cannot send friend request to yourself");

        if (friendRepo.existsByRequesterIdAndReceiverIdAndStatus(requesterId, targetUserId, FriendStatus.PENDING))
            throw new IllegalStateException("Friend request already sent");

        Friend f = Friend.builder()
                .requester(User.builder().id(requesterId).build())
                .receiver(User.builder().id(targetUserId).build())
                .status(FriendStatus.PENDING)
                .build();

        friendRepo.save(f);

        return SendFriendRequestResponseDto.builder()
                .requestId(f.getId())
                .status("pending")
                .createdAt(f.getCreatedAt())
                .build();
    }

    // PUT /friends/request/:requestId
    @Transactional
    public FriendActionResponseDto handleRequest(Long requestId, Long currentUserId, String action) {
        Friend f = friendRepo.findById(requestId)
                .orElseThrow(() -> new EntityNotFoundException("Friend request not found"));

        if (!f.getReceiver().getId().equals(currentUserId))
            throw new IllegalStateException("Not authorized");

        if (action.equals("accept")) {
            f.setStatus(FriendStatus.ACCEPTED);
            friendRepo.save(f);

            UserNode requester = userNodeRepo.findById(f.getRequester().getId())
                    .orElseThrow(() -> new EntityNotFoundException("User node not found"));
            UserNode receiver = userNodeRepo.findById(currentUserId)
                    .orElseThrow(() -> new EntityNotFoundException("User node not found"));

            requester.getFriends().add(receiver);
            userNodeRepo.save(requester);

            return FriendActionResponseDto.builder().status("accepted").build();
        } else {
            f.setStatus(FriendStatus.REJECTED);
            friendRepo.save(f);
            return FriendActionResponseDto.builder().status("declined").build();
        }
    }

    // GET /friends/requests
    public PagedResponseDto<PendingFriendRequestDto> getPendingRequests(Long userId, int page, int limit) {
        List<PendingFriendRequestDto> data = friendRepo
                .findByReceiverIdAndStatus(userId, FriendStatus.PENDING)
                .stream()
                .map(f -> PendingFriendRequestDto.builder()
                        .requestId(f.getId())
                        .fromUser(toMinimalUser(f.getRequester()))
                        .createdAt(f.getCreatedAt())
                        .build())
                .toList();

        return PagedResponseDto.<PendingFriendRequestDto>builder()
                .data(data)
                .total(data.size())
                .page(page)
                .limit(limit)
                .build();
    }

    // GET /friends
    public PagedResponseDto<MinimalUserDto> getFriends(Long userId, int page, int limit) {
        List<MinimalUserDto> data = userNodeRepo.findFriendsOf(userId)
                .stream()
                .map(this::toMinimalUserFromNode)
                .toList();

        return PagedResponseDto.<MinimalUserDto>builder()
                .data(data)
                .total(data.size())
                .page(page)
                .limit(limit)
                .build();
    }

    // DELETE /friends/:friendUserId
    @Transactional
    public void unfriend(Long userId, Long friendUserId) {
        Friend f = friendRepo.findByRequesterIdAndReceiverId(userId, friendUserId)
                .or(() -> friendRepo.findByRequesterIdAndReceiverId(friendUserId, userId))
                .orElseThrow(() -> new EntityNotFoundException("Friendship not found"));

        friendRepo.delete(f);

        userNodeRepo.findById(userId).ifPresent(u -> {
            u.getFriends().removeIf(n -> n.getId().equals(friendUserId));
            userNodeRepo.save(u);
        });
    }

    // GET /friends/suggestions
    public List<FriendSuggestionDto> getSuggestions(Long userId, int limit) {
        return userNodeRepo.findFriendRecommendations(userId)
                .stream()
                .limit(limit)
                .map(n -> FriendSuggestionDto.builder()
                        .user(toMinimalUserFromNode(n))
                        .mutualFriendsCount(0) // TODO: query Neo4j
                        .build())
                .toList();
    }

    // apelat din auth service la register
    @Transactional
    public void createUserNode(Long id, String email, String username, String firstName, String lastName, String avatarUrl) {
        if (userNodeRepo.existsById(id)) return;
        userNodeRepo.save(UserNode.builder()
                .id(id)
                .email(email)
                .username(username)
                .firstName(firstName)
                .lastName(lastName)
                .avatarUrl(avatarUrl)
                .build());
    }

    private MinimalUserDto toMinimalUser(User u) {
        return MinimalUserDto.builder()
                .id(u.getId())
                .username(u.getUsername())
                .displayName(u.getDisplayName())
                .avatarUrl(u.getProfilePicture())
                .build();
    }

    private MinimalUserDto toMinimalUserFromNode(UserNode n) {
        return MinimalUserDto.builder()
                .id(n.getId())
                .username(n.getUsername())
                .displayName(n.getFirstName() + " " + n.getLastName())
                .avatarUrl(n.getAvatarUrl())
                .build();
    }
}