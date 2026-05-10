package com.example.demo.controller;

import com.example.demo.dtos.friends.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.service.FriendService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // POST /friends/request/:targetUserId
    @PostMapping("/request/{targetUserId}")
    public ResponseEntity<SendFriendRequestResponseDto> sendRequest(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long targetUserId) {
        return ResponseEntity.ok(friendService.sendRequest(userId(jwt), targetUserId));
    }

    // PUT /friends/request/:requestId
    @PutMapping("/request/{requestId}")
    public ResponseEntity<FriendActionResponseDto> handleRequest(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long requestId,
            @Valid @RequestBody FriendActionDto dto) {
        return ResponseEntity.ok(friendService.handleRequest(requestId, userId(jwt), dto.action()));
    }

    // GET /friends/requests
    @GetMapping("/requests")
    public ResponseEntity<PagedResponseDto<PendingFriendRequestDto>> getPendingRequests(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(friendService.getPendingRequests(userId(jwt), page, limit));
    }

    // GET /friends
    @GetMapping
    public ResponseEntity<PagedResponseDto<MinimalUserDto>> getFriends(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(friendService.getFriends(userId(jwt), page, limit));
    }

    // DELETE /friends/:friendUserId
    @DeleteMapping("/{friendUserId}")
    public ResponseEntity<Void> unfriend(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long friendUserId) {
        friendService.unfriend(userId(jwt), friendUserId);
        return ResponseEntity.noContent().build();
    }

    // GET /friends/suggestions
    @GetMapping("/suggestions")
    public ResponseEntity<PagedResponseDto<FriendSuggestionDto>> getSuggestions(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "10") int limit) {
        // TODO: de confirmat cu Paul daca adaugam paginare la sugestii (dupa contractul de api e ok)
        return ResponseEntity.ok(friendService.getSuggestions(userId(jwt), limit));
    }

    // TODO: remove this endpoint - only for testing
    @PostMapping("/test/create-node")
    public ResponseEntity<Void> testCreateNode() {
        friendService.createUserNode(2L, "test@test.com", "testuser", "John", "Doe", "avatar.png");
        return ResponseEntity.ok().build();
    }

    // DELETE /friends/request/:requestId
    @DeleteMapping("/request/{requestId}")
    public ResponseEntity<Void> cancelRequest(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long requestId) {
        friendService.cancelRequest(requestId, userId(jwt));
        return ResponseEntity.noContent().build();
    }
}