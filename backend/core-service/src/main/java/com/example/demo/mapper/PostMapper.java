package com.example.demo.mapper;

import com.example.demo.dtos.posts.CommentDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Comment;
import com.example.demo.entity.Like;
import com.example.demo.entity.User;
import org.springframework.stereotype.Component;

@Component
public class PostMapper {

    public MinimalUserDto toMinimalUser(User u) {
        return new MinimalUserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture()
        );
    }

    public MinimalUserDto toMinimalUserFromLike(Like l) {
        return toMinimalUser(l.getUser());
    }

    public CommentDto toCommentDto(Comment c) {
        return new CommentDto(
                c.getId(),
                c.getContent(),
                toMinimalUser(c.getAuthor()),
                c.getPost().getId(),
                c.getCreatedAt()
        );
    }
}