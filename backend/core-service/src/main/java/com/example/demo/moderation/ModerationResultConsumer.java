package com.example.demo.moderation;

import com.example.demo.entity.Post;
import com.example.demo.repository.postgres.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModerationResultConsumer {

    private final PostRepository postRepository;

    @KafkaListener(topics = "${moderation.kafka.results-topic}")
    @Transactional
    public void onResult(ModerationResult result) {
        if (result == null || result.postId() == null || result.status() == null) {
            log.warn("Discarding malformed moderation result: {}", result);
            return;
        }

        Post post = postRepository.findById(result.postId()).orElse(null);
        if (post == null) {
            log.warn("Moderation result for unknown post {}, dropping", result.postId());
            return;
        }

        post.setModerationStatus(result.status());
        log.info("Post {} moderation status -> {} (text={}, image={}, reasons={})",
                post.getId(), result.status(), result.textScore(), result.imageScore(), result.reasons());
    }
}
