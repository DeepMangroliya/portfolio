"""Shared test fixtures: settings pointed at a fake model server, and that server's canned replies."""

from __future__ import annotations

import json
from collections.abc import Callable

import httpx
import pytest

from ask_api.data_access.corpus.site_passages import load_passages
from ask_api.data_access.model.client import ChatModelClient
from ask_api.shared.passages import Passage
from ask_api.shared.settings import AskSettings, ModelCfg


def sse_reply(*chunks: str) -> str:
    lines = [f"data: {json.dumps({'choices': [{'delta': {'content': c}}]})}" for c in chunks]
    return "\n\n".join([*lines, "data: [DONE]"]) + "\n\n"


@pytest.fixture
def settings() -> AskSettings:
    return AskSettings(model=ModelCfg(base_url="http://model.test/v1", name="test-model"), _env_file=None)  # type: ignore[call-arg]


@pytest.fixture
def passages() -> list[Passage]:
    return load_passages()


@pytest.fixture
def model_with(settings: AskSettings) -> Callable[[httpx.MockTransport], ChatModelClient]:
    def build(transport: httpx.MockTransport) -> ChatModelClient:
        return ChatModelClient(settings.model, httpx.AsyncClient(transport=transport))

    return build


def replying(*chunks: str) -> httpx.MockTransport:
    return httpx.MockTransport(lambda _request: httpx.Response(200, text=sse_reply(*chunks)))


def failing(status: int = 503) -> httpx.MockTransport:
    return httpx.MockTransport(lambda _request: httpx.Response(status))
