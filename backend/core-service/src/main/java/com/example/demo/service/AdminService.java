package com.example.demo.service;

import com.example.demo.dtos.auth.AdminUserDto;
import com.example.demo.dtos.auth.UserDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.mapper.UserMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final UserNodeRepository userNodeRepository;
    private final FeedMapper feedMapper;
    private final UserMapper userMapper;

    @Transactional
    public void deleteContent(Long adminId, Long contentId) {
        log.info("Admin {} deleting content {}", adminId, contentId);

        Post post = postRepository.findById(contentId)
                .orElseThrow(() -> new NotFoundException("Content not found"));

        post.setActive(false);
    }

    @Transactional
    public void deleteUser(Long adminId, Long targetUserId) {
        log.info("Admin {} deleting user {}", adminId, targetUserId);

        if (adminId.equals(targetUserId)) {
            throw new IllegalArgumentException("Administrators cannot delete their own account");
        }

        User user = userRepository.findByIdAndActiveTrue(targetUserId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        user.setActive(false);
        postRepository.findByAuthorIdAndActiveTrue(targetUserId)
                .forEach(post -> post.setActive(false));
        userNodeRepository.deleteUserNode(targetUserId);
    }

    public PagedResponseDto<PostDto> listByStatus(Long adminId, ModerationStatus status, int page, int limit) {
        int safePage = Math.max(page, 1);
        int safeLimit = Math.max(limit, 1);
        PageRequest pageable = PageRequest.of(safePage - 1, safeLimit, Sort.by("createdAt").descending());

        Page<PostDto> result = postRepository.findByModerationStatus(status, pageable)
                .map(p -> feedMapper.toPostDto(p, adminId));

        return new PagedResponseDto<>(result.getContent(), (int) result.getTotalElements(), safePage, safeLimit);
    }

    @Transactional
    public PostDto updateModerationStatus(Long adminId, Long postId, ModerationStatus newStatus) {
        log.info("Admin {} updating moderation status of post {} -> {}", adminId, postId, newStatus);
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));
        post.setModerationStatus(newStatus);
        return feedMapper.toPostDto(post, adminId);
    }

    @Transactional
    public UserDto validateUserAccount(Long adminId, Long targetUserId) {
        log.info("Admin {} validating account {}", adminId, targetUserId);

        User user = userRepository.findById(targetUserId)
                .filter(User::isActive)
                .orElseThrow(() -> new NotFoundException("User not found"));

        user.setValidated(true);
        return userMapper.toUserDto(userRepository.save(user));
    }

    public PagedResponseDto<AdminUserDto> listAndSearchUsers(Long adminId, String query, int page, int limit) {
        int safePage = Math.max(page, 1);
        int safeLimit = Math.max(limit, 1);
        String normalizedQuery = query == null ? "" : query.trim();

        log.info("Admin {} listing/searching users with query '{}'", adminId, normalizedQuery);

        PageRequest pageable = PageRequest.of(safePage - 1, safeLimit, Sort.by("createdAt").descending());

        Page<AdminUserDto> result;
        if (normalizedQuery.isBlank()) {
            result = userRepository.findAllActiveUsers(pageable)
                    .map(userMapper::toAdminUserDto);
        } else {
            result = userRepository.searchActiveUsersByUsernameDisplayNameOrEmail(normalizedQuery, pageable)
                    .map(userMapper::toAdminUserDto);
        }

        return new PagedResponseDto<>(result.getContent(), (int) result.getTotalElements(), safePage, safeLimit);
    }
}
