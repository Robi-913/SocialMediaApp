package com.example.demo.dtos.users;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfilePictureDto(
        @NotBlank
        @Size(max = 512)
        @JsonAlias({"profilePicture", "profilePictureUrl", "url"})
        String avatarUrl
) {}
