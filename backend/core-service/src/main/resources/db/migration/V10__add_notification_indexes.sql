CREATE INDEX idx_notification_user_read ON notification(user_id, is_read);
CREATE INDEX idx_notification_user_created ON notification(user_id, created_at DESC);