package com.example.demo.dtos.friends;

import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SendFriendRequestResponseDto {
    private Long requestId;
    private String status;
    private LocalDateTime createdAt;
}