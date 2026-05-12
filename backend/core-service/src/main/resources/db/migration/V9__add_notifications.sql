CREATE TABLE notification (
                              id          BIGSERIAL PRIMARY KEY,
                              user_id     BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                              type        VARCHAR(32)  NOT NULL,
                              message     TEXT         NOT NULL,
                              reference_id BIGINT,
                              is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
                              created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notification_user ON notification(user_id);