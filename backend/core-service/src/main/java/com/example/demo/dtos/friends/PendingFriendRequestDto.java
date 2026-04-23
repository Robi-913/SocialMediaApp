package com.example.demo.dtos.friends;

import com.example.demo.dtos.shared.MinimalUserDto;
import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PendingFriendRequestDto {
    private Long requestId;
    private MinimalUserDto fromUser;
    private LocalDateTime createdAt;
}
