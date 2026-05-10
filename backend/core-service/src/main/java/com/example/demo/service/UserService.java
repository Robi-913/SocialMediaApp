package com.example.demo.service;

import com.example.demo.dtos.auth.UserDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.dtos.users.PublicUserProfileDto;
import com.example.demo.dtos.users.UpdateUserDto;
import com.example.demo.dtos.users.UserProfileDto;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.FriendStatus;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.entity.enums.Role;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.mapper.UserMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.FriendRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserNodeRepository userNodeRepository;
    private final FriendRepository friendRepository;
    private final PostRepository postRepository;
    private final UserMapper userMapper;
    private final FeedMapper feedMapper;

    @Transactional
    public UserDto validateUserAccount(Long adminId, Long targetUserId) {
        log.info("Admin {} validating account {}", adminId, targetUserId);

        ensureAdmin(adminId);
        User user = findActiveUserById(targetUserId);

        user.setValidated(true);
        User savedUser = userRepository.save(user);

        return userMapper.toUserDto(savedUser);
    }

    @Transactional
    public UserDto updateProfilePicture(Long userId, String avatarUrl) {
        log.info("Updating profile picture for user {}", userId);

        User user = findActiveUser(userId);
        String normalizedAvatarUrl = avatarUrl.trim();

        user.setProfilePicture(normalizedAvatarUrl);
        User savedUser = userRepository.save(user);
        userNodeRepository.updateAvatarUrl(userId, normalizedAvatarUrl);

        return userMapper.toUserDto(savedUser);
    }

    @Transactional
    public void deleteProfilePicture(Long userId) {
        log.info("Deleting profile picture for user {}", userId);

        User user = findActiveUser(userId);
        user.setProfilePicture(null);
        userRepository.save(user);
        userNodeRepository.deleteAvatarUrl(userId);
    }

    private User findActiveUser(Long userId) {
        return userRepository.findByIdAndActiveTrue(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    private void ensureAdmin(Long userId) {
        User admin = findActiveUserById(userId);
        if (admin.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only administrators can validate user accounts");
        }
    }
    
    // GET /users/me
    public UserProfileDto getMyProfile(Long userId) {
        log.info("Fetching own profile for user {}", userId);
        User user = findActiveUserById(userId);
        int friendCount = friendRepository.countByUserIdAndStatus(userId, FriendStatus.ACCEPTED);
        return userMapper.toUserProfileDto(user, friendCount);
    }

    // GET /users/:userId
    public PublicUserProfileDto getUserProfile(Long requesterId, Long targetUserId) {
        log.info("Fetching public profile of user {} for requester {}", targetUserId, requesterId);
        User target = findActiveUserById(targetUserId);
        int friendCount = friendRepository.countByUserIdAndStatus(targetUserId, FriendStatus.ACCEPTED);
        boolean isFriend = friendRepository.existsByRequesterIdAndReceiverIdAndStatus(requesterId, targetUserId, FriendStatus.ACCEPTED)
                || friendRepository.existsByRequesterIdAndReceiverIdAndStatus(targetUserId, requesterId, FriendStatus.ACCEPTED);
        return userMapper.toPublicUserProfileDto(target, friendCount, isFriend);
    }

    // PUT /users/me
    @Transactional
    public UserProfileDto updateMyProfile(Long userId, UpdateUserDto dto) {
        log.info("Updating profile for user {}", userId);
        User user = findActiveUserById(userId);

        if (dto.displayName() != null) {
            String[] parts = dto.displayName().trim().split("\\s+", 2);
            user.setFirstName(parts[0]);
            user.setLastName(parts.length > 1 ? parts[1] : "");
        }
        if (dto.bio() != null) {
            user.setBio(dto.bio());
        }
        if (dto.avatarUrl() != null) {
            user.setProfilePicture(dto.avatarUrl());
        }

        int friendCount = friendRepository.countByUserIdAndStatus(userId, FriendStatus.ACCEPTED);
        return userMapper.toUserProfileDto(user, friendCount);
    }

    // GET /users/:userId/posts
    public PagedResponseDto<PostDto> getUserPosts(Long authorId, Long currentUserId, int page, int limit) {
        log.info("Fetching posts for user {}", authorId);
        if (userRepository.findByIdAndActiveTrue(authorId).isEmpty()) throw new NotFoundException("User not found");

        PageRequest pageable = PageRequest.of(Math.max(page, 1) - 1, Math.max(limit, 1), Sort.by("createdAt").descending());
        Page<PostDto> postPage = postRepository.findByAuthorIdAndActiveTrueAndModerationStatus(
                        authorId,
                        ModerationStatus.APPROVED,
                        pageable
                )
                .map(p -> feedMapper.toPostDto(p, currentUserId));

        return new PagedResponseDto<>(postPage.getContent(), (int) postPage.getTotalElements(), page, limit);
    }

    // GET /users/search
    public PagedResponseDto<MinimalUserDto> searchUsers(String query, int page, int limit) {
        int safePage = Math.max(page, 1);
        int safeLimit = Math.max(limit, 1);
        String normalizedQuery = query == null ? "" : query.trim();

        log.info("Searching users by query '{}'", normalizedQuery);

        if (normalizedQuery.isBlank()) {
            return new PagedResponseDto<>(List.of(), 0, safePage, safeLimit);
        }

        PageRequest pageRequest = PageRequest.of(safePage - 1, safeLimit);
        Page<User> result = normalizedQuery.startsWith("@")
                ? searchByHandle(normalizedQuery, pageRequest)
                : userRepository.searchActiveUsersByName(normalizedQuery, pageRequest);

        List<MinimalUserDto> data = result.getContent()
                .stream()
                .map(this::toMinimalUser)
                .toList();

        return new PagedResponseDto<>(data, (int) result.getTotalElements(), safePage, safeLimit);
    }

    private Page<User> searchByHandle(String query, PageRequest pageRequest) {
        String handle = query.substring(1).trim();
        if (handle.isBlank()) {
            return Page.empty(pageRequest);
        }
        return userRepository.searchActiveUsersByHandle(handle, pageRequest);
    }

    private MinimalUserDto toMinimalUser(User user) {
        return new MinimalUserDto(
                user.getId(),
                user.getUsername(),
                user.getDisplayName(),
                user.getProfilePicture(),
                null // friendStatus - se seteaza in alta parte
        );
    }

    private User findActiveUserById(Long id) {
        return userRepository.findById(id)
                .filter(User::isActive)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }
}

