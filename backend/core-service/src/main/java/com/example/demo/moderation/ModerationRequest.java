package com.example.demo.moderation;

public record ModerationRequest(Long postId, String content, String mediaUrl) {}
