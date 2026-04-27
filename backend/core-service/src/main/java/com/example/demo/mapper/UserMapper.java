package com.example.demo.mapper;

import com.example.demo.dtos.auth.RegisterRequest;
import com.example.demo.dtos.auth.UserDto;
import com.example.demo.entity.User;
import com.example.demo.entity.enums.Role;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserDto toUserDto(User u) {
        return new UserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture(),
                u.getBio(),
                u.getRole(),
                u.getCreatedAt()
        );
    }

    public User toUser(RegisterRequest req, String encodedPassword) {
        return User.builder()
                .username(req.username())
                .email(req.email())
                .password(encodedPassword)
                .firstName(req.firstName())
                .lastName(req.lastName())
                .role(Role.USER)
                .build();
    }
}
