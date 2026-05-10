import asyncio
import io
import logging
from typing import Optional

import httpx
from PIL import Image

from .config import settings

logger = logging.getLogger(__name__)


# Labels that the text classifier emits which we treat as "bad".
# For cardiffnlp/twitter-roberta-base-offensive: "offensive" is the positive class.
# For other toxicity models, this list is a sensible superset.
_BAD_TEXT_LABELS = {
    "offensive",
    "OFFENSIVE",
    "LABEL_1",
    "toxic",
    "TOXIC",
    "hate",
    "HATE",
}

_BAD_IMAGE_LABELS = {"nsfw", "NSFW", "porn", "explicit"}


def _max_score_for(scores, bad_labels) -> Optional[float]:
    if not scores:
        return None
    # scores can be either a list of {label, score} or a list of lists (top_k=None on HF >=4)
    if isinstance(scores[0], list):
        scores = scores[0]
    best = None
    for item in scores:
        label = item.get("label", "")
        score = float(item.get("score", 0.0))
        if label in bad_labels and (best is None or score > best):
            best = score
    return best


async def classify(text_pipe, image_pipe, request: dict) -> dict:
    content = request.get("content") or ""
    media_url = request.get("mediaUrl")

    loop = asyncio.get_running_loop()

    text_score: Optional[float] = None
    if content.strip():
        try:
            scores = await loop.run_in_executor(None, lambda: text_pipe(content))
            text_score = _max_score_for(scores, _BAD_TEXT_LABELS)
        except Exception:
            logger.exception("Text classification failed for post %s", request.get("postId"))

    image_score: Optional[float] = None
    if media_url:
        try:
            async with httpx.AsyncClient(timeout=settings.image_fetch_timeout_s) as client:
                resp = await client.get(media_url)
                resp.raise_for_status()
                image = Image.open(io.BytesIO(resp.content)).convert("RGB")
            scores = await loop.run_in_executor(None, lambda: image_pipe(image))
            image_score = _max_score_for(scores, _BAD_IMAGE_LABELS)
        except Exception:
            logger.exception("Image classification failed for post %s", request.get("postId"))

    candidate = max([s for s in (text_score, image_score) if s is not None], default=0.0)
    reasons = []
    if text_score is not None and text_score >= settings.low_threshold:
        reasons.append(f"text:{text_score:.2f}")
    if image_score is not None and image_score >= settings.low_threshold:
        reasons.append(f"image:{image_score:.2f}")

    if candidate >= settings.high_threshold:
        status = "BAD_CONTENT"
    elif candidate >= settings.low_threshold:
        status = "FLAGGED"
    else:
        status = "VALIDATED"

    return {
        "postId": request["postId"],
        "status": status,
        "textScore": text_score,
        "imageScore": image_score,
        "reasons": reasons,
    }
