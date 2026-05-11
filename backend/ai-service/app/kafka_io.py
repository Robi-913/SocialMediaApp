import asyncio
import json
import logging

from aiokafka import AIOKafkaConsumer, AIOKafkaProducer

from .config import settings
from .moderator import classify

logger = logging.getLogger(__name__)


class ModerationWorker:
    def __init__(self, text_pipe, image_pipe):
        self._text_pipe = text_pipe
        self._image_pipe = image_pipe
        self._consumer: AIOKafkaConsumer | None = None
        self._producer: AIOKafkaProducer | None = None
        self._task: asyncio.Task | None = None
        self._stop = asyncio.Event()

    async def start(self) -> None:
        self._consumer = AIOKafkaConsumer(
            settings.kafka_requests_topic,
            bootstrap_servers=settings.kafka_bootstrap_servers,
            group_id=settings.kafka_group_id,
            auto_offset_reset="earliest",
            enable_auto_commit=True,
            value_deserializer=lambda v: json.loads(v.decode("utf-8")),
        )
        self._producer = AIOKafkaProducer(
            bootstrap_servers=settings.kafka_bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode("utf-8"),
        )
        await self._consumer.start()
        await self._producer.start()
        self._task = asyncio.create_task(self._run())
        logger.info(
            "Moderation worker started; subscribed to %s, publishing to %s",
            settings.kafka_requests_topic,
            settings.kafka_results_topic,
        )

    async def stop(self) -> None:
        self._stop.set()
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        if self._consumer:
            await self._consumer.stop()
        if self._producer:
            await self._producer.stop()
        logger.info("Moderation worker stopped")

    async def _run(self) -> None:
        assert self._consumer is not None and self._producer is not None
        async for msg in self._consumer:
            if self._stop.is_set():
                break
            request = msg.value
            post_id = request.get("postId") if isinstance(request, dict) else None
            try:
                result = await classify(self._text_pipe, self._image_pipe, request)
            except Exception:
                logger.exception("Classification crashed for post %s; skipping", post_id)
                continue

            try:
                await self._producer.send_and_wait(settings.kafka_results_topic, result)
                logger.info("Published verdict for post %s: %s", post_id, result["status"])
            except Exception:
                logger.exception("Failed to publish verdict for post %s", post_id)
