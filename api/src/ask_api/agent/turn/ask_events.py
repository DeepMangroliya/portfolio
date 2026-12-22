"""What an Ask turn emits, in order: sources (if any), answer text, then done."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from ask_api.shared.passages import Citation

# model: the model wrote it; quoted: the model failed, so sources were quoted; direct: no search was needed.
AnswerMode = Literal["model", "quoted", "direct"]


@dataclass(frozen=True)
class SourcesFound:
    citations: list[Citation]


@dataclass(frozen=True)
class TextDelta:
    text: str


@dataclass(frozen=True)
class TurnDone:
    mode: AnswerMode
    elapsed_ms: int


AskEvent = SourcesFound | TextDelta | TurnDone
