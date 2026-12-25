import httpx
from fastapi.testclient import TestClient

from ask_api.agent.registration import build_agent_services
from ask_api.data_access.limits.in_memory import InMemoryRateLimiter
from ask_api.data_access.model.client import ChatModelClient
from ask_api.data_access.registration import DataAccess
from ask_api.presentation.bootstrap.app import create_app
from ask_api.presentation.resources import AppResources
from ask_api.shared.passages import Passage
from ask_api.shared.settings import AskSettings, RateLimitCfg
from tests.conftest import replying


def _client(settings: AskSettings, passages: list[Passage], on_workers: bool = False) -> TestClient:
    app = create_app(settings, limit_binding=object() if on_workers else None)
    client = TestClient(app)
    client.__enter__()
    data = DataAccess(
        passages,
        ChatModelClient(settings.model, httpx.AsyncClient(transport=replying("Answer [1]."))),
        InMemoryRateLimiter(settings.rate_limit),
    )
    app.state.resources = AppResources(settings, data, build_agent_services(settings, data))
    return client


def _from_site(settings: AskSettings) -> dict[str, str]:
    return {"Origin": settings.cors_origins[0]}


def test_streams_server_sent_events(settings: AskSettings, passages: list[Passage]) -> None:
    response = _client(settings, passages).post(
        "/api/ask", json={"question": "What results have you delivered?"}, headers=_from_site(settings)
    )
    assert response.headers["content-type"].startswith("text/event-stream")
    assert (
        "event: sources" in response.text
        and "Answer [1]." in response.text
        and "event: done" in response.text
    )


def test_rejects_empty_and_overlong_questions(settings: AskSettings, passages: list[Passage]) -> None:
    client = _client(settings, passages)
    assert client.post("/api/ask", json={"question": ""}, headers=_from_site(settings)).status_code == 422
    assert (
        client.post("/api/ask", json={"question": "x" * 301}, headers=_from_site(settings)).status_code == 422
    )


def test_cors_allows_only_the_site(settings: AskSettings, passages: list[Passage]) -> None:
    client = _client(settings, passages)
    allowed = client.options(
        "/api/ask", headers={"Origin": settings.cors_origins[0], "Access-Control-Request-Method": "POST"}
    )
    blocked = client.options(
        "/api/ask", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"}
    )
    assert allowed.status_code == 200 and blocked.status_code == 400


def test_refuses_requests_not_from_the_site(settings: AskSettings, passages: list[Passage]) -> None:
    client = _client(settings, passages)
    question = {"question": "What results have you delivered?"}
    assert client.post("/api/ask", json=question).status_code == 403
    assert (
        client.post("/api/ask", json=question, headers={"Origin": "https://evil.example"}).status_code == 403
    )


def _ask_as(client: TestClient, settings: AskSettings, ip: str) -> int:
    headers = {**_from_site(settings), "CF-Connecting-IP": ip}
    return client.post(
        "/api/ask", json={"question": "What results have you delivered?"}, headers=headers
    ).status_code


def test_refuses_a_visitor_over_the_rate_limit(settings: AskSettings, passages: list[Passage]) -> None:
    settings.rate_limit = RateLimitCfg(questions=2, period_s=60)
    client = _client(settings, passages, on_workers=True)
    assert [_ask_as(client, settings, "1.2.3.4") for _ in range(3)] == [200, 200, 429]
    assert _ask_as(client, settings, "5.6.7.8") == 200


def test_ignores_a_forged_visitor_header_off_workers(settings: AskSettings, passages: list[Passage]) -> None:
    settings.rate_limit = RateLimitCfg(questions=2, period_s=60)
    client = _client(settings, passages)
    assert [_ask_as(client, settings, f"10.0.0.{i}") for i in range(3)] == [200, 200, 429]
