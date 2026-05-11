import logging

from transformers import pipeline

from .config import settings

logger = logging.getLogger(__name__)


def load_text_classifier():
    logger.info("Loading text classifier: %s", settings.text_model)
    return pipeline(
        "text-classification",
        model=settings.text_model,
        top_k=None,
        truncation=True,
    )


def load_image_classifier():
    logger.info("Loading image classifier: %s", settings.image_model)
    return pipeline(
        "image-classification",
        model=settings.image_model,
        top_k=None,
    )
