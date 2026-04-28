CREATE TABLE post_like (
                           id         BIGSERIAL PRIMARY KEY,
                           user_id    BIGINT    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
                           post_id    BIGINT    NOT NULL REFERENCES post (id) ON DELETE CASCADE,
                           created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           CONSTRAINT uq_like_user_post UNIQUE (user_id, post_id)
);

CREATE INDEX idx_like_post ON post_like (post_id);
CREATE INDEX idx_like_user ON post_like (user_id);

CREATE TABLE comment (
                         id         BIGSERIAL PRIMARY KEY,
                         author_id  BIGINT    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
                         post_id    BIGINT    NOT NULL REFERENCES post (id) ON DELETE CASCADE,
                         content    TEXT      NOT NULL,
                         created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comment_post ON comment (post_id);