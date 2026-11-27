# syntax=docker/dockerfile:1.7
# ---------- Stage 1: build wheels ----------
FROM python:3.11-slim AS builder

ENV PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
RUN apt-get update && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /build
COPY requirements.txt .
RUN python -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip wheel \
    && /opt/venv/bin/pip install -r requirements.txt

# ---------- Stage 2: runtime ----------
FROM python:3.11-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    PORT=8080 \
    ENVIRONMENT=production \
    LOG_FORMAT=json \
    ML_MODEL_PATH=/app/artifacts

# libgomp is required by XGBoost at runtime
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 gridpulse \
    && useradd --system --uid 10001 --gid gridpulse --home /app --shell /usr/sbin/nologin gridpulse

COPY --from=builder /opt/venv /opt/venv

WORKDIR /app
COPY --chown=gridpulse:gridpulse app ./app
COPY --chown=gridpulse:gridpulse alembic ./alembic
COPY --chown=gridpulse:gridpulse alembic.ini pyproject.toml start.sh ./
COPY --chown=gridpulse:gridpulse scripts ./scripts
COPY --chown=gridpulse:gridpulse static ./static
RUN mkdir -p /app/artifacts && chown -R gridpulse:gridpulse /app/artifacts

USER gridpulse
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD curl -fsS "http://127.0.0.1:${PORT}/health" || exit 1

# Cloud Run injects $PORT (default 8080). One worker per container; scale with instances.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips='*'"]
