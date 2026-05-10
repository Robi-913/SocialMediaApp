package com.example.demo.service.moderation;

import com.example.demo.entity.enums.ModerationStatus;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AiContentModerationService {

    private final RestClient restClient;
    private final boolean enabled;
    private final String apiUrl;
    private final String apiKey;
    private final String model;
    private final boolean failOpen;
    private final Set<String> blockedCategories;

    public AiContentModerationService(
            RestClient.Builder restClientBuilder,
            @Value("${app.ai-moderation.enabled:false}") boolean enabled,
            @Value("${app.ai-moderation.api-url:https://api.openai.com/v1/moderations}") String apiUrl,
            @Value("${app.ai-moderation.api-key:}") String apiKey,
            @Value("${app.ai-moderation.model:omni-moderation-latest}") String model,
            @Value("${app.ai-moderation.fail-open:true}") boolean failOpen,
            @Value("${app.ai-moderation.blocked-categories:sexual/minors,self-harm/intent,self-harm/instructions,violence/graphic,hate/threatening,harassment/threatening,illicit/violent}") String blockedCategories
    ) {
        this.restClient = restClientBuilder.build();
        this.enabled = enabled;
        this.apiUrl = apiUrl;
        this.apiKey = apiKey;
        this.model = model;
        this.failOpen = failOpen;
        this.blockedCategories = parseCategories(blockedCategories);
    }

    public ModerationDecision analyze(String content) {
        String normalizedContent = content == null ? "" : content.trim();
        if (normalizedContent.isBlank()) {
            return ModerationDecision.approved();
        }
        if (!enabled) {
            log.debug("AI moderation is disabled; approving content locally");
            return ModerationDecision.approved();
        }
        if (apiKey == null || apiKey.isBlank()) {
            return handleUnavailable("AI moderation API key is not configured", null);
        }

        try {
            OpenAiModerationResponse response = restClient.post()
                    .uri(apiUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(headers -> headers.setBearerAuth(apiKey))
                    .body(new OpenAiModerationRequest(model, normalizedContent))
                    .retrieve()
                    .body(OpenAiModerationResponse.class);

            if (response == null || response.results() == null || response.results().isEmpty()) {
                return handleUnavailable("AI moderation API returned an empty response", null);
            }

            return toDecision(response.results().get(0));
        } catch (RestClientException ex) {
            return handleUnavailable("AI moderation request failed", ex);
        }
    }

    private ModerationDecision toDecision(OpenAiModerationResult result) {
        Map<String, Boolean> categories = result.categories() == null ? Map.of() : result.categories();
        List<String> flaggedCategories = categories.entrySet()
                .stream()
                .filter(entry -> Boolean.TRUE.equals(entry.getValue()))
                .map(Map.Entry::getKey)
                .sorted()
                .toList();

        boolean flagged = result.flagged();
        boolean blocked = flaggedCategories.stream().anyMatch(blockedCategories::contains);
        ModerationStatus status = blocked
                ? ModerationStatus.BLOCKED
                : flagged ? ModerationStatus.FLAGGED : ModerationStatus.APPROVED;

        return new ModerationDecision(status, flagged, blocked, flaggedCategories);
    }

    private ModerationDecision handleUnavailable(String message, Exception ex) {
        if (failOpen) {
            if (ex == null) {
                log.warn("{}; approving content because fail-open is enabled", message);
            } else {
                log.warn("{}; approving content because fail-open is enabled", message, ex);
            }
            return ModerationDecision.approved();
        }

        throw new IllegalStateException(message, ex);
    }

    private Set<String> parseCategories(String categories) {
        if (categories == null || categories.isBlank()) {
            return Set.of();
        }

        return Arrays.stream(categories.split(","))
                .map(String::trim)
                .filter(category -> !category.isBlank())
                .collect(Collectors.toSet());
    }

    private record OpenAiModerationRequest(String model, String input) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record OpenAiModerationResponse(List<OpenAiModerationResult> results) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record OpenAiModerationResult(
            boolean flagged,
            Map<String, Boolean> categories,
            @JsonProperty("category_scores") Map<String, Double> categoryScores
    ) {
    }
}
