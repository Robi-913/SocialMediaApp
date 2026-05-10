package com.example.demo.service;

import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.posts.CreatePostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.mapper.PostMapper;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import com.example.demo.service.moderation.AiContentModerationService;
import com.example.demo.service.moderation.ModerationDecision;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PostServiceTest {

    @Test
    void createPostKeepsFlaggedContentActiveButMarksModerationStatus() {
        PostRepository postRepository = mock(PostRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        FeedMapper feedMapper = mock(FeedMapper.class);
        AiContentModerationService moderationService = mock(AiContentModerationService.class);

        User author = User.builder().id(1L).username("ana").firstName("Ana").lastName("Pop").build();
        when(userRepository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(author));
        when(moderationService.analyze("risky text"))
                .thenReturn(new ModerationDecision(ModerationStatus.FLAGGED, true, false, List.of("hate")));
        when(postRepository.save(any(Post.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(feedMapper.toPostDto(any(Post.class), eq(1L))).thenAnswer(invocation -> {
            Post post = invocation.getArgument(0);
            return new PostDto(
                    post.getId(),
                    post.getDescription(),
                    null,
                    new MinimalUserDto(1L, "ana", "Ana Pop", null, null),
                    0,
                    0,
                    false,
                    post.getModerationStatus(),
                    post.getCreatedAt()
            );
        });

        PostService service = new PostService(
                postRepository,
                mock(LikeRepository.class),
                mock(CommentRepository.class),
                userRepository,
                feedMapper,
                mock(PostMapper.class),
                moderationService
        );

        PostDto response = service.createPost(1L, new CreatePostDto("risky text", null));

        assertThat(response.moderationStatus()).isEqualTo(ModerationStatus.FLAGGED);
    }

    @Test
    void createPostBlocksContentWhenModerationDecisionIsBlocked() {
        PostRepository postRepository = mock(PostRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        FeedMapper feedMapper = mock(FeedMapper.class);
        AiContentModerationService moderationService = mock(AiContentModerationService.class);

        User author = User.builder().id(1L).username("ana").firstName("Ana").lastName("Pop").build();
        when(userRepository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(author));
        when(moderationService.analyze("bad text"))
                .thenReturn(new ModerationDecision(ModerationStatus.BLOCKED, true, true, List.of("violence/graphic")));
        when(postRepository.save(any(Post.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(feedMapper.toPostDto(any(Post.class), eq(1L))).thenAnswer(invocation -> {
            Post post = invocation.getArgument(0);
            assertThat(post.isActive()).isFalse();
            return new PostDto(
                    post.getId(),
                    post.getDescription(),
                    null,
                    new MinimalUserDto(1L, "ana", "Ana Pop", null, null),
                    0,
                    0,
                    false,
                    post.getModerationStatus(),
                    post.getCreatedAt()
            );
        });

        PostService service = new PostService(
                postRepository,
                mock(LikeRepository.class),
                mock(CommentRepository.class),
                userRepository,
                feedMapper,
                mock(PostMapper.class),
                moderationService
        );

        PostDto response = service.createPost(1L, new CreatePostDto("bad text", null));

        assertThat(response.moderationStatus()).isEqualTo(ModerationStatus.BLOCKED);
    }
}
