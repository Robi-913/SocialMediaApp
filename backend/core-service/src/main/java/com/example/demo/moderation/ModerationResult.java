package com.example.demo.moderation;

import com.example.demo.entity.enums.ModerationStatus;

import java.util.List;

public record ModerationResult(
        Long postId,
        ModerationStatus status,
        Double textScore,
        Double imageScore,
        List<String> reasons
) {}
