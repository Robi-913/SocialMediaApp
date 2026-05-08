package com.example.demo.mapper;

import com.example.demo.dtos.posts.CommentDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Comment;
import com.example.demo.entity.Like;
import com.example.demo.entity.User;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PostMapper {

    private final LikeRepository likeRepo;
    private final CommentRepository commentRepo;
    private final FriendService friendService;

    public MinimalUserDto toMinimalUser(User u, Long currentUserId) {
        return new MinimalUserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture(),
                friendService.getRelationshipStatus(currentUserId, u.getId())
        );
    }

    public MinimalUserDto toMinimalUserFromLike(Like l, Long currentUserId) {
        return toMinimalUser(l.getUser(), currentUserId);
    }

    public CommentDto toCommentDto(Comment c, Long currentUserId) {
        return new CommentDto(
                c.getId(),
                c.getContent(),
                toMinimalUser(c.getAuthor(), currentUserId),
                c.getPost().getId(),
                c.getCreatedAt()
        );
    }
}