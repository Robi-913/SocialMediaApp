package com.example.demo.service.moderation;

import com.example.demo.entity.enums.ModerationStatus;

import java.util.List;

public record ModerationDecision(
        ModerationStatus status,
        boolean flagged,
        boolean blocked,
        List<String> categories
) {

    public static ModerationDecision approved() {
        return new ModerationDecision(ModerationStatus.APPROVED, false, false, List.of());
    }
}
