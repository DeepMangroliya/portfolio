"""Site passages the assistant answers from, and the citations it shows beside an answer."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Passage:
    text: str
    source: str  # breadcrumb shown as the citation, such as "Work › Charger Logistics"
    href: str
    keys: str = ""  # words that help search but aren't shown: titles, stack
    weight: float = 1.0  # ranking prior: summaries and results outrank single bullet points


@dataclass(frozen=True)
class Citation:
    number: int
    source: str
    href: str
