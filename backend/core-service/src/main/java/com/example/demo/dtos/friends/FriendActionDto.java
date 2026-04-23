package com.example.demo.dtos.friends;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class FriendActionDto {
    @NotBlank
    @Pattern(regexp = "accept|decline")
    private String action;
}
