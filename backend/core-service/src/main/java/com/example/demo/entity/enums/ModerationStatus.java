package com.example.demo.entity.enums;

import java.util.List;

public enum ModerationStatus {
    NOT_PROCESSED,
    VALIDATED,
    FLAGGED,
    BAD_CONTENT;

    public static final List<ModerationStatus> PUBLICLY_VISIBLE = List.of(NOT_PROCESSED, VALIDATED);
}
