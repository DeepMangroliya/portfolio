# syntax=docker/dockerfile:1.7
#
# Runtime image for the Ask API (FastAPI under uvicorn), for any container host.
# Build from the repository root: docker build -f .github/docker/Dockerfile -t ask-api api
# The live site runs the same code as a Cloudflare Python Worker; this image is the portable copy.

# ---------- Builder: resolve runtime dependencies from the lock file ----------
FROM python:3.13-slim AS builder

COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /usr/local/bin/uv
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never

WORKDIR /app
COPY pyproject.toml uv.lock README.md* ./
COPY src ./src
RUN uv sync --frozen --no-dev --group server

# ---------- Gates: a hard dependency of the runtime image ----------
# The runtime stage copies the environment from HERE, so no image exists unless all five gates pass.
# This stage's dev tools never reach the runtime image.
FROM builder AS test

COPY tests ./tests
COPY scripts ./scripts
RUN uv sync --frozen --group dev \
    && uv run --no-sync ruff check src tests scripts \
    && uv run --no-sync ruff format --check src tests scripts \
    && uv run --no-sync mypy src \
    && uv run --no-sync lint-imports \
    && uv run --no-sync pytest -q -m "not integration" \
    && uv sync --frozen --no-dev --group server

# ---------- Runtime ----------
FROM python:3.13-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH" \
    PORT=8080

WORKDIR /app
# --from=test (not builder), so the gates run on every image build.
COPY --from=test /app/.venv /app/.venv
COPY --from=test /app/src /app/src

# pip and setuptools are install-time only; removing them drops CVEs that scanners flag in their vendored code.
RUN pip uninstall -y pip setuptools wheel 2>/dev/null; \
    useradd --create-home --shell /bin/false askapi
USER askapi

EXPOSE 8080
# Settings come from ASK_* environment variables; ASK_MODEL__BASE_URL is required outside Cloudflare.
# One worker is enough for streamed answers; scale with replicas.
CMD ["sh", "-c", "exec uvicorn ask_api.presentation.bootstrap.app:create_app --factory --host 0.0.0.0 --port ${PORT}"]
