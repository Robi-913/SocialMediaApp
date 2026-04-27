package com.example.demo.controller;

import com.example.demo.dtos.friends.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.service.FriendService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;

    // POST /friends/request/:targetUserId
    @PostMapping("/request/{targetUserId}")
    public ResponseEntity<SendFriendRequestResponseDto> sendRequest(
            @PathVariable Long targetUserId) {
        // TODO: ia requesterId din JWT
        Long requesterId = 1L;
        return ResponseEntity.ok(friendService.sendRequest(requesterId, targetUserId));
    }

    // PUT /friends/request/:requestId
    @PutMapping("/request/{requestId}")
    public ResponseEntity<FriendActionResponseDto> handleRequest(
            @PathVariable Long requestId,
            @Valid @RequestBody FriendActionDto dto) {
        // TODO: ia currentUserId din JWT
        Long currentUserId = 1L;
        return ResponseEntity.ok(friendService.handleRequest(requestId, currentUserId, dto.action()));
    }

    // GET /friends/requests
    @GetMapping("/requests")
    public ResponseEntity<PagedResponseDto<PendingFriendRequestDto>> getPendingRequests(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        // TODO: ia userId din JWT
        Long userId = 1L;
        return ResponseEntity.ok(friendService.getPendingRequests(userId, page, limit));
    }

    // GET /friends
    @GetMapping
    public ResponseEntity<PagedResponseDto<MinimalUserDto>> getFriends(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        // TODO: ia userId din JWT
        Long userId = 1L;
        return ResponseEntity.ok(friendService.getFriends(userId, page, limit));
    }

    // DELETE /friends/:friendUserId
    @DeleteMapping("/{friendUserId}")
    public ResponseEntity<Void> unfriend(@PathVariable Long friendUserId) {
        // TODO: ia userId din JWT
        Long userId = 1L;
        friendService.unfriend(userId, friendUserId);
        return ResponseEntity.noContent().build();
    }

    // GET /friends/suggestions
    @GetMapping("/suggestions")
    public ResponseEntity<PagedResponseDto<FriendSuggestionDto>> getSuggestions(
            @RequestParam(defaultValue = "10") int limit) {
        // TODO: ia userId din JWT
        // TODO: de confirmat cu Paul daca adaugam paginare la sugestii (dupa contractul de api e ok)
        Long userId = 1L;
        return ResponseEntity.ok(friendService.getSuggestions(userId, limit));
    }
}