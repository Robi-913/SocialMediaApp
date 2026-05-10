package com.example.demo.service;

import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.entity.enums.Role;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final UserNodeRepository userNodeRepository;

    @Transactional
    public void deleteContent(Long adminId, Long contentId) {
        log.info("Admin {} deleting content {}", adminId, contentId);

        ensureAdmin(adminId);
        Post post = postRepository.findById(contentId)
                .orElseThrow(() -> new NotFoundException("Content not found"));

        post.setActive(false);
        post.setModerationStatus(ModerationStatus.BLOCKED);
    }

    @Transactional
    public void deleteUser(Long adminId, Long targetUserId) {
        log.info("Admin {} deleting user {}", adminId, targetUserId);

        ensureAdmin(adminId);
        if (adminId.equals(targetUserId)) {
            throw new IllegalArgumentException("Administrators cannot delete their own account");
        }

        User user = userRepository.findByIdAndActiveTrue(targetUserId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        user.setActive(false);
        postRepository.findByAuthorIdAndActiveTrue(targetUserId)
                .forEach(post -> {
                    post.setActive(false);
                    post.setModerationStatus(ModerationStatus.BLOCKED);
                });
        userNodeRepository.deleteUserNode(targetUserId);
    }

    private void ensureAdmin(Long userId) {
        User admin = userRepository.findByIdAndActiveTrue(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        if (admin.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only administrators can perform this action");
        }
    }
}
