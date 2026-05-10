package com.example.demo.moderation;

import com.example.demo.entity.Post;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class ModerationProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${moderation.kafka.requests-topic}")
    private String requestsTopic;

    public void send(Post post) {
        ModerationRequest req = new ModerationRequest(
                post.getId(),
                post.getDescription(),
                post.getMediaUrl()
        );
        try {
            kafkaTemplate.send(requestsTopic, String.valueOf(post.getId()), req);
            log.info("Published moderation request for post {}", post.getId());
        } catch (Exception e) {
            log.error("Failed to publish moderation request for post {}: {}", post.getId(), e.getMessage());
        }
    }
}
