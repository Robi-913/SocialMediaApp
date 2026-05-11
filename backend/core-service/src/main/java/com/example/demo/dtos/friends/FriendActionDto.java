package com.example.demo.dtos.friends;

import jakarta.validation.constraints.NotNull;

public record FriendActionDto(
        @NotNull
        FriendAction action
) {
    public enum FriendAction {
        ACCEPT, DECLINE, CANCEL
    }
}