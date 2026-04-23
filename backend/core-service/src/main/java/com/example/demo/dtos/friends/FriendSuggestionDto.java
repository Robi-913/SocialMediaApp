package com.example.demo.dtos.friends;

import com.example.demo.dtos.shared.MinimalUserDto;

public record FriendSuggestionDto(
        MinimalUserDto user,
        int mutualFriendsCount
) {}