package com.example.demo.controller;

import com.example.demo.dtos.posts.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // POST /posts
    @PostMapping
    public ResponseEntity<PostDto> createPost(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreatePostDto dto) {
        return ResponseEntity.ok(postService.createPost(userId(jwt), dto));
    }

    // GET /posts/:postId
    @GetMapping("/{postId}")
    public ResponseEntity<PostDto> getPost(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId) {
        return ResponseEntity.ok(postService.getPost(postId, userId(jwt)));
    }

    // DELETE /posts/:postId
    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId) {
        postService.deletePost(postId, userId(jwt));
        return ResponseEntity.noContent().build();
    }

    // POST /posts/:postId/like
    @PostMapping("/{postId}/like")
    public ResponseEntity<LikeResponseDto> toggleLike(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId) {
        return ResponseEntity.ok(postService.toggleLike(postId, userId(jwt)));
    }

    // GET /posts/:postId/likes
    @GetMapping("/{postId}/likes")
    public ResponseEntity<PagedResponseDto<MinimalUserDto>> getLikes(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(postService.getLikes(postId, userId(jwt), page, limit));
    }

    // GET /posts/:postId/comments
    @GetMapping("/{postId}/comments")
    public ResponseEntity<PagedResponseDto<CommentDto>> getComments(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(postService.getComments(postId, userId(jwt), page, limit));
    }

    // POST /posts/:postId/comments
    @PostMapping("/{postId}/comments")
    public ResponseEntity<CommentDto> addComment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId,
            @Valid @RequestBody CreateCommentDto dto) {
        return ResponseEntity.ok(postService.addComment(postId, userId(jwt), dto));
    }

    // PUT /posts/:postId
    @PutMapping("/{postId}")
    public ResponseEntity<PostDto> updatePost(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId,
            @Valid @RequestBody CreatePostDto dto) {
        return ResponseEntity.ok(postService.updatePost(postId, userId(jwt), dto));
    }

    // DELETE /posts/:postId/comments/:commentId
    @DeleteMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long postId,
            @PathVariable Long commentId) {
        postService.deleteComment(commentId, userId(jwt));
        return ResponseEntity.noContent().build();
    }
}