from collections.abc import AsyncIterator

from ask_api.agent.turn.ask_events import AskEvent, SourcesFound, TextDelta, TurnDone
from ask_api.presentation.streaming.ask_stream import FLUSH_PADDING, ask_sse
from ask_api.shared.passages import Citation


async def _events(*items: AskEvent) -> AsyncIterator[AskEvent]:
    for item in items:
        yield item


async def test_frames_in_order() -> None:
    frames = [
        f
        async for f in ask_sse(
            _events(SourcesFound([Citation(1, "Work", "/w")]), TextDelta("Hi"), TurnDone("model", 5))
        )
    ]
    assert frames[0] == FLUSH_PADDING
    assert frames[1].startswith("event: sources\n") and '"number": 1' in frames[1]
    assert frames[2] == 'event: delta\ndata: {"text": "Hi"}\n\n'
    assert frames[3].startswith("event: done\n")


async def test_failure_becomes_an_error_frame() -> None:
    async def broken() -> AsyncIterator[AskEvent]:
        yield TextDelta("partial")
        raise RuntimeError("boom")

    frames = [f async for f in ask_sse(broken())]
    assert frames[-1].startswith("event: error\n") and "boom" not in frames[-1]
