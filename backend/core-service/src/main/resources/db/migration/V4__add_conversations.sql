CREATE TABLE conversation (
                              id         BIGSERIAL PRIMARY KEY,
                              user1_id   BIGINT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                              user2_id   BIGINT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                              created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                              CONSTRAINT uq_conversation UNIQUE (user1_id, user2_id)
);

CREATE INDEX idx_conversation_user1 ON conversation(user1_id);
CREATE INDEX idx_conversation_user2 ON conversation(user2_id);

ALTER TABLE message ADD COLUMN conversation_id BIGINT REFERENCES conversation(id) ON DELETE CASCADE;
ALTER TABLE message DROP COLUMN receiver_id;

CREATE INDEX idx_message_conversation ON message(conversation_id);