package com.example.demo.controller;

import com.example.demo.dtos.auth.UserDto;
import com.example.demo.dtos.users.UpdateProfilePictureDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.dtos.users.PublicUserProfileDto;
import com.example.demo.dtos.users.UpdateUserDto;
import com.example.demo.dtos.users.UserProfileDto;
import com.example.demo.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // PATCH /users/:userId/validate
    @PatchMapping("/{targetUserId}/validate")
    public ResponseEntity<UserDto> validateUserAccount(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long targetUserId) {
        return ResponseEntity.ok(userService.validateUserAccount(userId(jwt), targetUserId));
    }

    // PUT /users/me/profile-picture
    @PutMapping("/me/profile-picture")
    public ResponseEntity<UserDto> updateProfilePicture(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfilePictureDto dto) {
        return ResponseEntity.ok(userService.updateProfilePicture(userId(jwt), dto.avatarUrl()));
    }

    // DELETE /users/me/profile-picture
    @DeleteMapping("/me/profile-picture")
    public ResponseEntity<Void> deleteProfilePicture(@AuthenticationPrincipal Jwt jwt) {
        userService.deleteProfilePicture(userId(jwt));
        return ResponseEntity.noContent().build();
    }

    // GET /users/me
    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getMyProfile(@AuthenticationPrincipal Jwt jwt) {
            return ResponseEntity.ok(userService.getMyProfile(userId(jwt)));
    }

    // PUT /users/me
    @PutMapping("/me")
    public ResponseEntity<UserProfileDto> updateMyProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateUserDto dto) {
        return ResponseEntity.ok(userService.updateMyProfile(userId(jwt), dto));
    }

    // GET /users/search
    @GetMapping("/search")
    public ResponseEntity<PagedResponseDto<MinimalUserDto>> searchUsers(
            @RequestParam String q,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(userService.searchUsers(q, page, limit));
    }

    // GET /users/:userId
    @GetMapping("/{userId}")
    public ResponseEntity<PublicUserProfileDto> getUserProfile(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long userId) {
        return ResponseEntity.ok(userService.getUserProfile(userId(jwt), userId));
    }

    // GET /users/:userId/posts
    @GetMapping("/{userId}/posts")
    public ResponseEntity<PagedResponseDto<PostDto>> getUserPosts(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long userId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(userService.getUserPosts(userId, userId(jwt), page, limit));
    }
}
