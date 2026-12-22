import json
from dataclasses import dataclass
from typing import Any

import pytest

from ask_api.data_access.model import workers_ai_binding
from ask_api.data_access.model.workers_ai_binding import WorkersAIBindingClient
from ask_api.shared.exceptions import ModelUnavailableError
from ask_api.shared.settings import ModelCfg


@dataclass
class _Bytes:
    data: bytes

    def to_bytes(self) -> bytes:
        return self.data


@dataclass
class _Read:
    done: bool
    value: _Bytes | None = None


class _Reader:
    """Stands in for a JavaScript stream reader: hands out byte chunks, then reports done."""

    def __init__(self, chunks: list[bytes]) -> None:
        self._chunks = chunks

    async def read(self) -> _Read:
        return _Read(False, _Bytes(self._chunks.pop(0))) if self._chunks else _Read(True)


class _Binding:
    def __init__(self, chunks: list[bytes] | None = None, error: Exception | None = None) -> None:
        self.calls: list[tuple[str, Any]] = []
        self._chunks, self._error = chunks or [], error

    async def run(self, model: str, request: Any) -> Any:
        self.calls.append((model, request))
        if self._error:
            raise self._error
        reader = _Reader(self._chunks)
        return type("Stream", (), {"getReader": lambda _self: reader})()


@pytest.fixture(autouse=True)
def _plain_python_requests(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(workers_ai_binding, "to_js", lambda value: value)


def _sse(*texts: str) -> bytes:
    return b"".join(f"data: {json.dumps({'response': t})}\n\n".encode() for t in texts) + b"data: [DONE]\n\n"


async def _collect(client: WorkersAIBindingClient) -> str:
    return "".join([t async for t in client.stream([{"role": "user", "content": "hi"}])])


async def test_streams_text_across_split_chunks() -> None:
    raw = _sse("Deep ", "builds AI.")
    binding = _Binding([raw[:7], raw[7:30], raw[30:]])
    assert await _collect(WorkersAIBindingClient(binding, ModelCfg())) == "Deep builds AI."
    model, request = binding.calls[0]
    assert model == "@cf/meta/llama-3.3-70b-instruct-fp8-fast" and request["stream"] is True


async def test_binding_errors_become_model_unavailable() -> None:
    client = WorkersAIBindingClient(_Binding(error=RuntimeError("quota exceeded")), ModelCfg())
    with pytest.raises(ModelUnavailableError, match="quota exceeded"):
        await _collect(client)


async def test_reads_openai_style_chunks_too() -> None:
    chunk = {"choices": [{"delta": {"content": "Hello"}}]}
    raw = f"data: {json.dumps(chunk)}\n\ndata: [DONE]\n\n".encode()
    assert await _collect(WorkersAIBindingClient(_Binding([raw]), ModelCfg())) == "Hello"
