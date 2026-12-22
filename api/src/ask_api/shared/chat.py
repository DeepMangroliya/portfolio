"""The message shape chat models accept, and the interface every model client implements."""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Literal, Protocol, TypedDict


class ChatMessage(TypedDict):
    role: Literal["system", "user", "assistant"]
    content: str


class ChatModel(Protocol):
    """A model that streams answer text: the Workers AI binding in production, any OpenAI-compatible server locally."""

    def stream(self, messages: list[ChatMessage]) -> AsyncIterator[str]: ...

    async def close(self) -> None: ...
