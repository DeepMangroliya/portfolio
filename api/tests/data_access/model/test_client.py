from collections.abc import Callable

import httpx
import pytest
from pydantic import SecretStr

from ask_api.data_access.model.client import ChatModelClient
from ask_api.shared.exceptions import ModelUnavailableError
from ask_api.shared.settings import ModelCfg
from tests.conftest import failing, replying, sse_reply


async def _collect(client: ChatModelClient) -> str:
    return "".join([t async for t in client.stream([{"role": "user", "content": "hi"}])])


async def test_streams_text_until_done(model_with: Callable[[httpx.MockTransport], ChatModelClient]) -> None:
    assert await _collect(model_with(replying("Deep ", "builds AI."))) == "Deep builds AI."


async def test_skips_keepalives_and_malformed_lines(
    model_with: Callable[[httpx.MockTransport], ChatModelClient],
) -> None:
    body = ": keep-alive\n\ndata: {not json\n\n" + sse_reply("ok")
    transport = httpx.MockTransport(lambda _r: httpx.Response(200, text=body))
    assert await _collect(model_with(transport)) == "ok"


async def test_error_status_raises(model_with: Callable[[httpx.MockTransport], ChatModelClient]) -> None:
    with pytest.raises(ModelUnavailableError, match="503"):
        await _collect(model_with(failing(503)))


async def test_unreachable_server_raises(
    model_with: Callable[[httpx.MockTransport], ChatModelClient],
) -> None:
    def refuse(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("refused", request=request)

    with pytest.raises(ModelUnavailableError, match="unreachable"):
        await _collect(model_with(httpx.MockTransport(refuse)))


async def test_requests_a_stream_from_the_configured_server() -> None:
    seen: list[httpx.Request] = []

    def record(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, text=sse_reply("x"))

    cfg = ModelCfg(base_url="http://model.test/v1", name="m")
    await _collect(ChatModelClient(cfg, httpx.AsyncClient(transport=httpx.MockTransport(record))))
    assert b'"stream":true' in seen[0].content.replace(b" ", b"")
    assert str(seen[0].url) == "http://model.test/v1/chat/completions"


async def test_sends_the_api_key_only_when_set() -> None:
    seen: list[httpx.Request] = []

    def record(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, text=sse_reply("x"))

    for key in ("k-123", ""):
        cfg = ModelCfg(base_url="http://model.test/v1", api_key=SecretStr(key))
        await _collect(ChatModelClient(cfg, httpx.AsyncClient(transport=httpx.MockTransport(record))))
    assert seen[0].headers["authorization"] == "Bearer k-123"
    assert "authorization" not in seen[1].headers


@pytest.mark.integration
async def test_local_ollama_answers() -> None:
    client = ChatModelClient(ModelCfg(base_url="http://localhost:11434/v1", name="qwen2.5:3b"))
    assert (await _collect(client)).strip()
