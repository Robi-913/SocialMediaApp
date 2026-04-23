package com.example.demo.dtos.shared;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MinimalUserDto {
    private Long id;
    private String username;
    private String displayName;
    private String avatarUrl;
}