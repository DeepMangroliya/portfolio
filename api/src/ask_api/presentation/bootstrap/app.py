"""Create the FastAPI app: build resources once at startup, close them at shutdown."""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ask_api.agent.registration import build_agent_services
from ask_api.data_access.registration import build_data_access
from ask_api.presentation.api import ask
from ask_api.presentation.resources import AppResources
from ask_api.shared.settings import AskSettings


@asynccontextmanager
async def _lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings: AskSettings = app.state.settings
    data = build_data_access(settings, app.state.ai_binding, app.state.limit_binding)
    app.state.resources = AppResources(settings, data, build_agent_services(settings, data))
    yield
    await data.close()


def create_app(
    settings: AskSettings | None = None, ai_binding: Any = None, limit_binding: Any = None
) -> FastAPI:
    """Create the app; on Cloudflare the two bindings are Workers AI and the per-visitor rate limit."""
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    app = FastAPI(title="Ask API", lifespan=_lifespan)
    app.state.settings = settings or AskSettings()
    app.state.ai_binding = ai_binding
    app.state.limit_binding = limit_binding
    app.add_middleware(
        CORSMiddleware,
        allow_origins=app.state.settings.cors_origins,
        allow_methods=["POST"],
        allow_headers=["Content-Type"],
    )
    app.include_router(ask.router)

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app
