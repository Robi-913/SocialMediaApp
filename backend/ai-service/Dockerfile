FROM python:3.12-slim

WORKDIR /app

ENV HF_HOME=/models \
    TRANSFORMERS_OFFLINE=0 \
    PIP_NO_CACHE_DIR=1

COPY requirements.txt .
RUN pip install --no-cache-dir --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt

# Pre-download models into the image so first request doesn't stall.
ARG TEXT_MODEL=cardiffnlp/twitter-roberta-base-offensive
ARG IMAGE_MODEL=Falconsai/nsfw_image_detection
RUN python -c "from transformers import pipeline; pipeline('text-classification', model='${TEXT_MODEL}'); pipeline('image-classification', model='${IMAGE_MODEL}')"

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
