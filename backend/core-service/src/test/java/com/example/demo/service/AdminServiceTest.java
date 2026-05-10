package com.example.demo.service;

import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.entity.enums.Role;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.PostRepository;
import com.example.demo.repository.postgres.UserRepository;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AdminServiceTest {

    @Test
    void deleteContentMarksPostInactiveAndBlocked() {
        UserRepository userRepository = mock(UserRepository.class);
        PostRepository postRepository = mock(PostRepository.class);
        UserNodeRepository userNodeRepository = mock(UserNodeRepository.class);

        User admin = User.builder().id(1L).role(Role.ADMIN).active(true).build();
        Post post = Post.builder().id(10L).active(true).moderationStatus(ModerationStatus.APPROVED).build();

        when(userRepository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(admin));
        when(postRepository.findById(10L)).thenReturn(Optional.of(post));

        AdminService service = new AdminService(userRepository, postRepository, userNodeRepository);

        service.deleteContent(1L, 10L);

        assertThat(post.isActive()).isFalse();
        assertThat(post.getModerationStatus()).isEqualTo(ModerationStatus.BLOCKED);
    }

    @Test
    void deleteUserDeactivatesUserBlocksPostsAndDeletesNeo4jNode() {
        UserRepository userRepository = mock(UserRepository.class);
        PostRepository postRepository = mock(PostRepository.class);
        UserNodeRepository userNodeRepository = mock(UserNodeRepository.class);

        User admin = User.builder().id(1L).role(Role.ADMIN).active(true).build();
        User target = User.builder().id(2L).role(Role.USER).active(true).build();
        Post post = Post.builder().id(10L).active(true).moderationStatus(ModerationStatus.APPROVED).build();

        when(userRepository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(admin));
        when(userRepository.findByIdAndActiveTrue(2L)).thenReturn(Optional.of(target));
        when(postRepository.findByAuthorIdAndActiveTrue(2L)).thenReturn(List.of(post));

        AdminService service = new AdminService(userRepository, postRepository, userNodeRepository);

        service.deleteUser(1L, 2L);

        assertThat(target.isActive()).isFalse();
        assertThat(post.isActive()).isFalse();
        assertThat(post.getModerationStatus()).isEqualTo(ModerationStatus.BLOCKED);
        verify(userNodeRepository).deleteUserNode(2L);
    }
}
