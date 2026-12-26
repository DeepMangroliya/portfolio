"""Build every long-lived I/O object once, at startup."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from ask_api.data_access.corpus.site_passages import load_passages
from ask_api.data_access.limits.in_memory import InMemoryRateLimiter
from ask_api.data_access.limits.workers_binding import WorkersRateLimiter
from ask_api.data_access.model.client import ChatModelClient
from ask_api.data_access.model.workers_ai_binding import WorkersAIBindingClient
from ask_api.shared.chat import ChatModel
from ask_api.shared.limits import RateLimiter
from ask_api.shared.passages import Passage
from ask_api.shared.settings import AskSettings, ModelCfg


@dataclass
class DataAccess:
    passages: list[Passage]
    model: ChatModel
    limiter: RateLimiter

    async def close(self) -> None:
        await self.model.close()


def build_data_access(settings: AskSettings, ai_binding: Any = None, limit_binding: Any = None) -> DataAccess:
    limiter = WorkersRateLimiter(limit_binding) if limit_binding else InMemoryRateLimiter(settings.rate_limit)
    return DataAccess(load_passages(), build_model(settings.model, ai_binding), limiter)


def build_model(cfg: ModelCfg, ai_binding: Any = None) -> ChatModel:
    """Use the OpenAI-compatible server when one is configured, otherwise the Worker's AI binding.

    Raises:
        ValueError: neither is available, so the app would fail on its first question.
    """
    if cfg.base_url:
        return ChatModelClient(cfg)
    if ai_binding is None:
        raise ValueError("Set ASK_MODEL__BASE_URL, or run on Workers with the AI binding")
    return WorkersAIBindingClient(ai_binding, cfg)
