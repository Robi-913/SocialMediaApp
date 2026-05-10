ALTER TABLE post ALTER COLUMN moderation_status DROP DEFAULT;

UPDATE post
SET moderation_status = 'NOT_PROCESSED'
WHERE moderation_status NOT IN ('VALIDATED', 'FLAGGED', 'BAD_CONTENT');

ALTER TABLE post ALTER COLUMN moderation_status SET DEFAULT 'NOT_PROCESSED';
