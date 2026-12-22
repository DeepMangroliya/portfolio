"""The answer used when the model is unavailable: the best passages, quoted and cited."""

from __future__ import annotations

import re

from ask_api.agent.retrieval.keyword_index import ScoredPassage

# Split only where a sentence really ends, so "4.8s" and "e.g." stay whole.
_SENTENCE_END = re.compile(r"(?<=[.!?])\s+(?=[A-Z“\"(])")
_MAX_QUOTES = 3
_MAX_QUOTE_CHARS = 280


def quote_evidence(evidence: list[ScoredPassage]) -> str:
    quotes = evidence[:_MAX_QUOTES]
    return " ".join(f"{_opening(q.passage.text)} [{i}]" for i, q in enumerate(quotes, start=1))


def _opening(text: str) -> str:
    """Return the first sentence or two, up to about the quote length limit."""
    out = ""
    for sentence in _SENTENCE_END.split(text):
        if out and len(out) + len(sentence) > _MAX_QUOTE_CHARS:
            break
        out = f"{out} {sentence}".strip()
        if len(out) > _MAX_QUOTE_CHARS * 0.6:
            break
    return out or text
