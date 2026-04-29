package com.example.demo.service;

import com.example.demo.dtos.auth.UserDto;
import com.example.demo.entity.User;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.mapper.UserMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserNodeRepository userNodeRepository;
    private final UserMapper userMapper;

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
}
