from collections.abc import Callable

import httpx

from ask_api.agent.retrieval.keyword_index import KeywordIndex
from ask_api.agent.turn.ask_events import AskEvent, SourcesFound, TextDelta, TurnDone
from ask_api.agent.turn.ask_turn import AskTurn
from ask_api.data_access.model.client import ChatModelClient
from ask_api.shared.passages import Passage
from ask_api.shared.settings import AskSettings
from tests.conftest import failing, replying

ModelFactory = Callable[[httpx.MockTransport], ChatModelClient]


async def _run(turn: AskTurn, question: str) -> list[AskEvent]:
    return [e async for e in turn.run(question)]


def _turn(settings: AskSettings, passages: list[Passage], model: ChatModelClient) -> AskTurn:
    return AskTurn(KeywordIndex(passages), model, settings.owner, settings.retrieval)


def _text(events: list[AskEvent]) -> str:
    return "".join(e.text for e in events if isinstance(e, TextDelta))


async def test_grounded_answer_streams_after_sources(
    settings: AskSettings, passages: list[Passage], model_with: ModelFactory
) -> None:
    events = await _run(
        _turn(settings, passages, model_with(replying("Deep saved ", "$440K [1]."))),
        "What results have you delivered?",
    )
    assert isinstance(events[0], SourcesFound) and events[0].citations
    assert _text(events) == "Deep saved $440K [1]."
    assert isinstance(events[-1], TurnDone) and events[-1].mode == "model"


async def test_model_failure_quotes_the_sources(
    settings: AskSettings, passages: list[Passage], model_with: ModelFactory
) -> None:
    events = await _run(_turn(settings, passages, model_with(failing())), "What results have you delivered?")
    assert "[1]" in _text(events)
    assert events[-1] == TurnDone("quoted", events[-1].elapsed_ms)  # type: ignore[union-attr]


async def test_off_limits_never_reaches_the_model(
    settings: AskSettings, passages: list[Passage], model_with: ModelFactory
) -> None:
    def explode(_request: httpx.Request) -> httpx.Response:
        raise AssertionError("model must not be called")

    events = await _run(
        _turn(settings, passages, model_with(httpx.MockTransport(explode))), "What is your salary?"
    )
    assert settings.owner.email in _text(events)
    assert not any(isinstance(e, SourcesFound) for e in events)


async def test_unknown_topic_declines_without_guessing(
    settings: AskSettings, passages: list[Passage], model_with: ModelFactory
) -> None:
    events = await _run(
        _turn(settings, passages, model_with(failing())), "What is your favourite pizza topping?"
    )
    assert "doesn’t cover" in _text(events)
    assert events[-1].mode == "direct"  # type: ignore[union-attr]


async def test_greeting_says_who_it_is(
    settings: AskSettings, passages: list[Passage], model_with: ModelFactory
) -> None:
    assert "assistant" in _text(await _run(_turn(settings, passages, model_with(failing())), "hi"))
