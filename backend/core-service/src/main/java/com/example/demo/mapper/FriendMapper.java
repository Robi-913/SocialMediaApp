package com.example.demo.mapper;

import com.example.demo.dtos.friends.PendingFriendRequestDto;
import com.example.demo.dtos.friends.SendFriendRequestResponseDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Friend;
import com.example.demo.entity.User;
import com.example.demo.entity.neo4j.UserNode;
import com.example.demo.entity.enums.FriendStatus;
import org.springframework.stereotype.Component;

@Component
public class FriendMapper {

    public MinimalUserDto toMinimalUser(User u) {
        return new MinimalUserDto(
                u.getId(),
                u.getUsername(),
                u.getDisplayName(),
                u.getProfilePicture(),
                null // friendStatus - nu avem context aici
        );
    }

    public MinimalUserDto toMinimalUserFromNode(UserNode n) {
        return new MinimalUserDto(
                n.getId(),
                n.getUsername(),
                n.getFirstName() + " " + n.getLastName(),
                n.getAvatarUrl(),
                null // friendStatus - se seteaza in service
        );
    }

    public SendFriendRequestResponseDto toSendResponse(Friend f) {
        return new SendFriendRequestResponseDto(
                f.getId(),
                FriendStatus.PENDING.name().toLowerCase(),
                f.getCreatedAt()
        );
    }

    public PendingFriendRequestDto toPendingDto(Friend f) {
        return new PendingFriendRequestDto(
                f.getId(),
                toMinimalUser(f.getRequester()),
                f.getCreatedAt()
        );
    }
}