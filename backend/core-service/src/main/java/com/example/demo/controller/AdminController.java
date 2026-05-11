package com.example.demo.controller;

import com.example.demo.dtos.admin.UpdateModerationStatusDto;
import com.example.demo.dtos.auth.AdminUserDto;
import com.example.demo.dtos.auth.UserDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // GET /admin/content?status=FLAGGED&page=&limit=
    @GetMapping("/content")
    public ResponseEntity<PagedResponseDto<PostDto>> listContent(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "FLAGGED") ModerationStatus status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(adminService.listByStatus(userId(jwt), status, page, limit));
    }

    // PUT /admin/content/:id/status
    @PutMapping("/content/{id}/status")
    public ResponseEntity<PostDto> updateContentStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpdateModerationStatusDto dto) {
        return ResponseEntity.ok(adminService.updateModerationStatus(userId(jwt), id, dto.status()));
    }

    // DELETE /admin/content/:id
    @DeleteMapping("/content/{id}")
    public ResponseEntity<Void> deleteContent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        adminService.deleteContent(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    // PATCH /admin/users/:id/validate
    @PatchMapping("/users/{id}/validate")
    public ResponseEntity<UserDto> validateUser(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        return ResponseEntity.ok(adminService.validateUserAccount(userId(jwt), id));
    }

    // GET /admin/users
    @GetMapping("/users")
    public ResponseEntity<PagedResponseDto<AdminUserDto>> listUsers(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(adminService.listAndSearchUsers(userId(jwt), q, page, limit));
    }

    // DELETE /admin/users/:id
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        adminService.deleteUser(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }
}
