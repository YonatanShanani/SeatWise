# Stage 1: install dependencies into a virtual environment
FROM python:3.11-slim AS builder
WORKDIR /build
COPY pyproject.toml .
COPY app/ ./app/
RUN python -m venv /venv && \
    /venv/bin/pip install --no-cache-dir --upgrade pip && \
    /venv/bin/pip install --no-cache-dir .

# Stage 2: lean runtime image
FROM python:3.11-slim AS runtime
RUN groupadd --system appgroup && useradd --system --gid appgroup appuser
COPY --from=builder /venv /venv
WORKDIR /app
COPY app/ ./app/
RUN chown -R appuser:appgroup /app
USER appuser
ENV PATH="/venv/bin:$PATH"
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/api/seats')" || exit 1
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
