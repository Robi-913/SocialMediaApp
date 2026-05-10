package com.example.demo.service.moderation;

import com.example.demo.entity.enums.ModerationStatus;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;

class AiContentModerationServiceTest {

    @Test
    void analyzeApprovesContentWhenModerationIsDisabled() {
        AiContentModerationService service = new AiContentModerationService(
                RestClient.builder(),
                false,
                "https://example.test/moderations",
                "",
                "omni-moderation-latest",
                true,
                "violence/graphic"
        );

        ModerationDecision decision = service.analyze("hello world");

        assertThat(decision.status()).isEqualTo(ModerationStatus.APPROVED);
        assertThat(decision.flagged()).isFalse();
        assertThat(decision.blocked()).isFalse();
        assertThat(decision.categories()).isEmpty();
    }
}
