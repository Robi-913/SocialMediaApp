package com.example.demo.mapper;

import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Post;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
@RequiredArgsConstructor
public class FeedMapper {

    private final LikeRepository likeRepo;
    private final CommentRepository commentRepo;

    public PostDto toPostDto(Post p, Long currentUserId) {
        return new PostDto(
                p.getId(),
                p.getDescription(),
                null, // TODO: media url din S3
                toMinimalUser(p),
                (int) likeRepo.countByPostId(p.getId()),
                (int) commentRepo.countByPostId(p.getId()),
                likeRepo.existsByUserIdAndPostId(currentUserId, p.getId()),
                p.getCreatedAt()
        );
    }

    private MinimalUserDto toMinimalUser(Post p) {
        return new MinimalUserDto(
                p.getAuthor().getId(),
                p.getAuthor().getUsername(),
                p.getAuthor().getDisplayName(),
                p.getAuthor().getProfilePicture()
        );
    }
}