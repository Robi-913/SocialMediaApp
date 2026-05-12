package com.example.demo.service;

import com.example.demo.dtos.posts.*;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.dtos.shared.PagedResponseDto;
import com.example.demo.entity.Comment;
import com.example.demo.entity.Like;
import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.entity.enums.NotificationType;
import com.example.demo.entity.enums.Role;
import com.example.demo.exceptions.NotFoundException;
import com.example.demo.exceptions.UnauthorizedException;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.mapper.PostMapper;
import com.example.demo.moderation.ModerationProducer;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepo;
    private final LikeRepository likeRepo;
    private final CommentRepository commentRepo;
    private final UserRepository userRepo;
    private final FeedMapper feedMapper;
    private final PostMapper postMapper;
    private final ModerationProducer moderationProducer;
    private final NotificationService notificationService;

    // POST /posts
    @Transactional
    public PostDto createPost(Long userId, CreatePostDto dto) {
        log.info("User {} creating post", userId);
        User author = userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        Post post = postRepo.save(Post.builder()
                .author(author)
                .subject(dto.content())
                .description(dto.content())
                .mediaUrl(dto.mediaUrl())
                .build());

        moderationProducer.send(post);

        return feedMapper.toPostDto(post, userId);
    }

    // GET /posts/:postId
    public PostDto getPost(Long postId, Long currentUserId) {
        Post post = postRepo.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));
        if (!ModerationStatus.PUBLICLY_VISIBLE.contains(post.getModerationStatus())
                && !isAdmin(currentUserId)
                && !post.getAuthor().getId().equals(currentUserId)) {
            throw new NotFoundException("Post not found");
        }
        return feedMapper.toPostDto(post, currentUserId);
    }

    private boolean isAdmin(Long userId) {
        return userRepo.findById(userId)
                .map(u -> u.getRole() == Role.ADMIN)
                .orElse(false);
    }

    // DELETE /posts/:postId
    @Transactional
    public void deletePost(Long postId, Long currentUserId) {
        log.info("User {} deleting post {}", currentUserId, postId);
        Post post = postRepo.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));

        if (!post.getAuthor().getId().equals(currentUserId))
            throw new UnauthorizedException("Not authorized to delete this post");

        post.setActive(false);
    }

    // POST /posts/:postId/like - toggle
    @Transactional
    public LikeResponseDto toggleLike(Long postId, Long userId) {
        log.info("User {} toggling like on post {}", userId, postId);
        Post post = postRepo.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));

        return likeRepo.findByUserIdAndPostId(userId, postId).map(like -> {
            likeRepo.delete(like);
            return new LikeResponseDto(false, (int) likeRepo.countByPostId(postId));
        }).orElseGet(() -> {
            User user = userRepo.findById(userId)
                    .orElseThrow(() -> new NotFoundException("User not found"));
            likeRepo.save(Like.builder().user(user).post(post).build());

            // notificare doar daca nu e propriul post
            if (!post.getAuthor().getId().equals(userId)) {
                notificationService.createNotification(
                        post.getAuthor().getId(),
                        NotificationType.LIKE,
                        "Someone liked your post",
                        postId
                );
            }

            return new LikeResponseDto(true, (int) likeRepo.countByPostId(postId));
        });
    }

    // GET /posts/:postId/likes
    public PagedResponseDto<MinimalUserDto> getLikes(Long postId, Long currentUserId, int page, int limit) {
        List<MinimalUserDto> data = likeRepo.findByPostId(postId)
                .stream()
                .map(l -> postMapper.toMinimalUserFromLike(l, currentUserId))
                .toList();

        return new PagedResponseDto<>(data, (int) likeRepo.countByPostId(postId), page, limit);
    }

    // GET /posts/:postId/comments
    public PagedResponseDto<CommentDto> getComments(Long postId, Long currentUserId, int page, int limit) {
        List<CommentDto> data = commentRepo.findByPostIdOrderByCreatedAtAsc(postId)
                .stream()
                .map(c -> postMapper.toCommentDto(c, currentUserId))
                .toList();

        return new PagedResponseDto<>(data, (int) commentRepo.countByPostId(postId), page, limit);
    }

    // POST /posts/:postId/comments
    @Transactional
    public CommentDto addComment(Long postId, Long userId, CreateCommentDto dto) {
        log.info("User {} commenting on post {}", userId, postId);
        Post post = postRepo.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));
        User author = userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        Comment comment = commentRepo.save(Comment.builder()
                .post(post).author(author).content(dto.content()).build());

        // notificare doar daca nu e propriul post
        if (!post.getAuthor().getId().equals(userId)) {
            notificationService.createNotification(
                    post.getAuthor().getId(),
                    NotificationType.COMMENT,
                    "Someone commented on your post",
                    postId
            );
        }

        return postMapper.toCommentDto(comment, userId);
    }

    // PUT /posts/:postId
    @Transactional
    public PostDto updatePost(Long postId, Long currentUserId, CreatePostDto dto) {
        log.info("User {} updating post {}", currentUserId, postId);
        Post post = postRepo.findById(postId)
                .orElseThrow(() -> new NotFoundException("Post not found"));

        if (!post.getAuthor().getId().equals(currentUserId))
            throw new UnauthorizedException("Not authorized to update this post");

        post.setSubject(dto.content());
        post.setDescription(dto.content());
        // @Transactional - nu avem nevoie de save pt JPA
        return feedMapper.toPostDto(post, currentUserId);
    }

    // DELETE /posts/:postId/comments/:commentId
    @Transactional
    public void deleteComment(Long commentId, Long currentUserId) {
        log.info("User {} deleting comment {}", currentUserId, commentId);
        Comment comment = commentRepo.findById(commentId)
                .orElseThrow(() -> new NotFoundException("Comment not found"));

        if (!comment.getAuthor().getId().equals(currentUserId))
            throw new UnauthorizedException("Not authorized to delete this comment");

        commentRepo.delete(comment);
    }
}