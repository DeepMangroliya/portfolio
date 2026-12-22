"""Drop citation markers that point at no passage, as the answer streams, so every visible [n] is real."""

from __future__ import annotations

import re
from collections.abc import AsyncIterator

_MARKER = re.compile(r"\[(\d{1,2})\]")
# A marker can arrive split across chunks ("[", "4", "]"), so text after an open bracket waits.
_LONGEST_MARKER = len("[99]")


async def drop_unknown_citations(chunks: AsyncIterator[str], passage_count: int) -> AsyncIterator[str]:
    pending = ""
    async for chunk in chunks:
        pending += chunk
        ready, pending = _split_at_open_marker(pending)
        if ready:
            yield _clean(ready, passage_count)
    if pending:
        yield _clean(pending, passage_count)


def _split_at_open_marker(text: str) -> tuple[str, str]:
    """Split off a trailing "[" fragment that might still become a marker."""
    start = text.rfind("[")
    if start == -1 or "]" in text[start:] or len(text) - start > _LONGEST_MARKER:
        return text, ""
    return text[:start], text[start:]


def _clean(text: str, passage_count: int) -> str:
    return _MARKER.sub(lambda m: m.group(0) if 1 <= int(m.group(1)) <= passage_count else "", text)
