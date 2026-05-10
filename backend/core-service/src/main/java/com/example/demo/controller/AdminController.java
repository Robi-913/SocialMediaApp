package com.example.demo.controller;

import com.example.demo.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // DELETE /admin/content/:id
    @DeleteMapping("/content/{id}")
    public ResponseEntity<Void> deleteContent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id) {
        adminService.deleteContent(userId(jwt), id);
        return ResponseEntity.noContent().build();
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
