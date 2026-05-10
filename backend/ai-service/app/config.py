import os


class Settings:
    kafka_bootstrap_servers: str = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
    kafka_requests_topic: str = os.getenv("KAFKA_REQUESTS_TOPIC", "posts.moderation.requests")
    kafka_results_topic: str = os.getenv("KAFKA_RESULTS_TOPIC", "posts.moderation.results")
    kafka_group_id: str = os.getenv("KAFKA_GROUP_ID", "ai-service")
    text_model: str = os.getenv("TEXT_MODEL", "cardiffnlp/twitter-roberta-base-offensive")
    image_model: str = os.getenv("IMAGE_MODEL", "Falconsai/nsfw_image_detection")
    high_threshold: float = float(os.getenv("HIGH_THRESHOLD", "0.85"))
    low_threshold: float = float(os.getenv("LOW_THRESHOLD", "0.55"))
    image_fetch_timeout_s: float = float(os.getenv("IMAGE_FETCH_TIMEOUT_S", "10"))


settings = Settings()
