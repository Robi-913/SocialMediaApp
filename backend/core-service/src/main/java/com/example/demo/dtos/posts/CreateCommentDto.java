package com.example.demo.dtos.posts;

import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CreateCommentDto {
    @NotBlank
    @Size(max = 500)
    private String content;
}