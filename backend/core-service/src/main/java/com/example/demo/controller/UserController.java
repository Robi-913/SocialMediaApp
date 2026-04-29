package com.example.demo.controller;

import com.example.demo.dtos.auth.UserDto;
import com.example.demo.dtos.users.UpdateProfilePictureDto;
import com.example.demo.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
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
}
