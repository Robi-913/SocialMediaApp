package com.example.demo.dtos.friends;

import com.example.demo.dtos.shared.MinimalUserDto;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FriendSuggestionDto {
    private MinimalUserDto user;
    private int mutualFriendsCount;
}