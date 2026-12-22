"""Stream chat completions from an OpenAI-compatible server over HTTP, such as Ollama in local development."""

from __future__ import annotations

import json
from collections.abc import AsyncIterator

import httpx

from ask_api.shared.chat import ChatMessage
from ask_api.shared.exceptions import ModelUnavailableError
from ask_api.shared.settings import ModelCfg

_END_OF_STREAM = "[DONE]"


class ChatModelClient:
    def __init__(self, cfg: ModelCfg, http: httpx.AsyncClient | None = None) -> None:
        self._cfg = cfg
        self._http = http or httpx.AsyncClient(timeout=cfg.timeout_s)
        key = cfg.api_key.get_secret_value()
        self._headers = {"Authorization": f"Bearer {key}"} if key else {}

    async def stream(self, messages: list[ChatMessage]) -> AsyncIterator[str]:
        """Yield the answer text as the model writes it.

        Raises:
            ModelUnavailableError: the server could not be reached or returned an error status.
        """
        try:
            async with self._http.stream(
                "POST", self._cfg.chat_url, json=self._request(messages), headers=self._headers
            ) as reply:
                if reply.status_code != httpx.codes.OK:
                    raise ModelUnavailableError(f"model server returned HTTP {reply.status_code}")
                async for line in reply.aiter_lines():
                    payload = line.removeprefix("data:").strip()
                    if payload == _END_OF_STREAM:
                        return
                    if text := _delta_text(payload):
                        yield text
        except httpx.HTTPError as exc:
            raise ModelUnavailableError(f"model server unreachable: {exc}") from exc

    async def close(self) -> None:
        await self._http.aclose()

    def _request(self, messages: list[ChatMessage]) -> dict[str, object]:
        cfg = self._cfg
        return {
            "model": cfg.name,
            "messages": messages,
            "stream": True,
            "max_tokens": cfg.max_tokens,
            "temperature": cfg.temperature,
        }


def _delta_text(payload: str) -> str:
    """Return the new text in one streamed chunk; keep-alive and malformed lines carry none."""
    try:
        chunk = json.loads(payload)
    except json.JSONDecodeError:
        return ""
    choices = chunk.get("choices") or [{}]
    return str(choices[0].get("delta", {}).get("content") or "")
