package com.example.demo.dtos.admin;

import com.example.demo.entity.enums.ModerationStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateModerationStatusDto(@NotNull ModerationStatus status) {}
