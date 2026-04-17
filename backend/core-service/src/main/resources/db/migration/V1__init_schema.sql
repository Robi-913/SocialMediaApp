CREATE TABLE users (
    id               BIGSERIAL PRIMARY KEY,
    first_name       VARCHAR(100) NOT NULL,
    last_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    password         VARCHAR(255) NOT NULL,
    role             VARCHAR(32)  NOT NULL DEFAULT 'USER',
    profile_picture  VARCHAR(512),
    bio              TEXT,
    active           BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message (
    id          BIGSERIAL PRIMARY KEY,
    sender_id   BIGINT    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    receiver_id BIGINT    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    content     TEXT      NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read     BOOLEAN   NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_message_sender ON message (sender_id);
CREATE INDEX idx_message_receiver ON message (receiver_id);

CREATE TABLE friend (
    id              BIGSERIAL PRIMARY KEY,
    requester_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    receiver_id     BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    status          VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    last_updated_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_friend_pair UNIQUE (requester_id, receiver_id),
    CONSTRAINT ck_friend_not_self CHECK (requester_id <> receiver_id)
);

CREATE TABLE post (
    id                BIGSERIAL PRIMARY KEY,
    subject           VARCHAR(255) NOT NULL,
    description       TEXT,
    privacy           VARCHAR(32)  NOT NULL DEFAULT 'PUBLIC',
    author_id         BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    moderation_status VARCHAR(32)  NOT NULL DEFAULT 'PENDING'
);

CREATE INDEX idx_post_author ON post (author_id);

CREATE TABLE photo (
    id      BIGSERIAL PRIMARY KEY,
    url     VARCHAR(512) NOT NULL,
    post_id BIGINT       NOT NULL REFERENCES post (id) ON DELETE CASCADE
);

CREATE INDEX idx_photo_post ON photo (post_id);
