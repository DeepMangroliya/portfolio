"""Stream answers from Workers AI through the Worker's AI binding: no network hop and no API token."""

from __future__ import annotations

import json
from collections.abc import AsyncIterator
from typing import Any

from ask_api.shared.chat import ChatMessage
from ask_api.shared.exceptions import ModelUnavailableError
from ask_api.shared.settings import ModelCfg

_END_OF_STREAM = "[DONE]"


class WorkersAIBindingClient:
    def __init__(self, binding: Any, cfg: ModelCfg) -> None:
        self._binding = binding
        self._cfg = cfg

    async def stream(self, messages: list[ChatMessage]) -> AsyncIterator[str]:
        """Yield the answer text as the model writes it.

        Raises:
            ModelUnavailableError: the binding rejected the call or the stream broke.
        """
        try:
            body = await self._binding.run(self._cfg.name, to_js(self._request(messages)))
            async for line in _lines(body.getReader()):
                payload = line.removeprefix("data:").strip()
                if payload == _END_OF_STREAM:
                    return
                if text := _response_text(payload):
                    yield text
        except Exception as exc:  # the binding raises JavaScript errors, which share no Python base class
            raise ModelUnavailableError(f"Workers AI call failed: {exc}") from exc

    async def close(self) -> None:
        return None

    def _request(self, messages: list[ChatMessage]) -> dict[str, object]:
        cfg = self._cfg
        return {
            "messages": messages,
            "stream": True,
            "max_tokens": cfg.max_tokens,
            "temperature": cfg.temperature,
        }


def to_js(value: dict[str, object]) -> Any:
    """Convert a request to a JavaScript object; only importable inside the Workers runtime."""
    from js import Object  # type: ignore[import-not-found]
    from pyodide.ffi import to_js as convert

    return convert(value, dict_converter=Object.fromEntries)


async def _lines(reader: Any) -> AsyncIterator[str]:
    """Yield complete text lines from a JavaScript stream reader's byte chunks."""
    buffer = ""
    while not (chunk := await reader.read()).done:
        buffer += chunk.value.to_bytes().decode("utf-8")
        *complete, buffer = buffer.split("\n")
        for line in complete:
            yield line
    if buffer:
        yield buffer


def _response_text(payload: str) -> str:
    """Return the new text in one streamed chunk, in either of the two formats Workers AI models use."""
    try:
        chunk = json.loads(payload)
    except json.JSONDecodeError:
        return ""
    if "choices" in chunk:
        return str((chunk["choices"] or [{}])[0].get("delta", {}).get("content") or "")
    return str(chunk.get("response") or "")
