"""Turn Ask events into server-sent events: ``sources``, then ``delta`` text, then ``done``."""

from __future__ import annotations

import json
import logging
from collections.abc import AsyncIterator
from dataclasses import asdict

from ask_api.agent.turn.ask_events import AskEvent, SourcesFound, TextDelta, TurnDone

logger = logging.getLogger(__name__)
# Proxies buffer small writes; padding the first event flushes them so the visitor sees progress at once.
FLUSH_PADDING = ":" + " " * 2048 + "\n\n"


async def ask_sse(events: AsyncIterator[AskEvent]) -> AsyncIterator[str]:
    yield FLUSH_PADDING
    try:
        async for event in events:
            yield _encode(event)
    except Exception:
        logger.exception("ask turn failed")
        yield _frame("error", {"message": "Something went wrong. Please try again."})


def _encode(event: AskEvent) -> str:
    match event:
        case SourcesFound(citations=citations):
            return _frame("sources", {"citations": [asdict(c) for c in citations]})
        case TextDelta(text=text):
            return _frame("delta", {"text": text})
        case TurnDone(mode=mode, elapsed_ms=elapsed_ms):
            return _frame("done", {"mode": mode, "elapsed_ms": elapsed_ms})


def _frame(name: str, data: dict[str, object]) -> str:
    return f"event: {name}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"
