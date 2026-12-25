"""Cloudflare Workers entry point: build the FastAPI app once from the Worker's settings, then serve each request."""

from __future__ import annotations

import os
from typing import Any

from fastapi import FastAPI
from workers import WorkerEntrypoint, asgi

from ask_api.presentation.bootstrap.app import create_app
from ask_api.shared.settings import AskSettings

# Worker variables and secrets arrive on ``env``, not the process environment pydantic-settings reads.
_SETTING_NAMES = (
    "ASK_MODEL__BASE_URL",
    "ASK_MODEL__NAME",
    "ASK_CORS_ORIGINS",
)
_app: FastAPI | None = None


def _app_for(env: Any) -> FastAPI:
    global _app
    if _app is None:
        os.environ.update({n: str(getattr(env, n)) for n in _SETTING_NAMES if hasattr(env, n)})
        settings = AskSettings(_env_file=None)  # type: ignore[call-arg]
        _app = create_app(settings, ai_binding=env.AI, limit_binding=getattr(env, "ASK_LIMITER", None))
    return _app


class Default(WorkerEntrypoint):
    async def fetch(self, request: Any) -> Any:
        return await asgi.fetch(_app_for(self.env), request, self.env, self.ctx)
