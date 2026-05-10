import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from .kafka_io import ModerationWorker
from .models import load_image_classifier, load_text_classifier

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Loading classifiers...")
    text_pipe = load_text_classifier()
    image_pipe = load_image_classifier()
    worker = ModerationWorker(text_pipe, image_pipe)
    await worker.start()
    app.state.worker = worker
    try:
        yield
    finally:
        await worker.stop()


app = FastAPI(title="AI Service", version="0.2.0", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "ok"}
