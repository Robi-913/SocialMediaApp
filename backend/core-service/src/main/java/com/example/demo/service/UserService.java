package com.example.demo.service;

import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.User;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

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
                user.getProfilePicture()
        );
    }
}
