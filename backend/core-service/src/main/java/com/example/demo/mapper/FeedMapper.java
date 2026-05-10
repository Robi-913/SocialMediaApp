package com.example.demo.mapper;

import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Post;
import com.example.demo.entity.User;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.service.FriendService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class FeedMapper {

    private final LikeRepository likeRepo;
    private final CommentRepository commentRepo;
    private final FriendService friendService;

    public PostDto toPostDto(Post p, Long currentUserId) {
        return new PostDto(
                p.getId(),
                p.getDescription(),
                p.getMediaUrl(),
                toMinimalUser(p.getAuthor(), currentUserId),
                (int) likeRepo.countByPostId(p.getId()),
                (int) commentRepo.countByPostId(p.getId()),
                likeRepo.existsByUserIdAndPostId(currentUserId, p.getId()),
                p.getModerationStatus(),
                p.getCreatedAt()
        );
    }

    private MinimalUserDto toMinimalUser(User u, Long currentUserId) {
        return new MinimalUserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture(),
                friendService.getRelationshipStatus(currentUserId, u.getId())
        );
    }
}
