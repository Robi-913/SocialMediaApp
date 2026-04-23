package com.example.demo.dtos.posts;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CreatePostDto {
    @NotBlank
    @Size(max = 1000)
    private String content;

    private String mediaUrl;
}