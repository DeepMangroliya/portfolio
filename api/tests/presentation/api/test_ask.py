import httpx
from fastapi.testclient import TestClient

from ask_api.agent.registration import build_agent_services
from ask_api.data_access.model.client import ChatModelClient
from ask_api.data_access.registration import DataAccess
from ask_api.presentation.bootstrap.app import create_app
from ask_api.presentation.resources import AppResources
from ask_api.shared.passages import Passage
from ask_api.shared.settings import AskSettings
from tests.conftest import replying


def _client(settings: AskSettings, passages: list[Passage]) -> TestClient:
    app = create_app(settings)
    client = TestClient(app)
    client.__enter__()
    data = DataAccess(
        passages, ChatModelClient(settings.model, httpx.AsyncClient(transport=replying("Answer [1].")))
    )
    app.state.resources = AppResources(settings, data, build_agent_services(settings, data))
    return client


def test_streams_server_sent_events(settings: AskSettings, passages: list[Passage]) -> None:
    response = _client(settings, passages).post(
        "/api/ask", json={"question": "What results have you delivered?"}
    )
    assert response.headers["content-type"].startswith("text/event-stream")
    assert (
        "event: sources" in response.text
        and "Answer [1]." in response.text
        and "event: done" in response.text
    )


def test_rejects_empty_and_overlong_questions(settings: AskSettings, passages: list[Passage]) -> None:
    client = _client(settings, passages)
    assert client.post("/api/ask", json={"question": ""}).status_code == 422
    assert client.post("/api/ask", json={"question": "x" * 301}).status_code == 422


def test_cors_allows_only_the_site(settings: AskSettings, passages: list[Passage]) -> None:
    client = _client(settings, passages)
    allowed = client.options(
        "/api/ask", headers={"Origin": settings.cors_origins[0], "Access-Control-Request-Method": "POST"}
    )
    blocked = client.options(
        "/api/ask", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"}
    )
    assert allowed.status_code == 200 and blocked.status_code == 400
