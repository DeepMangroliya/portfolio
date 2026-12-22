"""BM25 keyword search over the site's passages, built once at startup."""

from __future__ import annotations

import math
from collections import Counter
from dataclasses import dataclass

from ask_api.agent.retrieval.tokens import query_terms, tokenize
from ask_api.shared.passages import Passage

# Standard BM25 constants: term-frequency saturation and length normalisation.
_K1 = 1.2
_B = 0.75


@dataclass(frozen=True)
class ScoredPassage:
    passage: Passage
    score: float


@dataclass(frozen=True)
class _Document:
    passage: Passage
    term_counts: Counter[str]
    length: int


class KeywordIndex:
    def __init__(self, passages: list[Passage]) -> None:
        self._documents = [_document(p) for p in passages]
        self._doc_freq: Counter[str] = Counter()
        for doc in self._documents:
            self._doc_freq.update(doc.term_counts.keys())
        self._avg_length = sum(d.length for d in self._documents) / max(len(self._documents), 1)

    def search(self, question: str) -> list[ScoredPassage]:
        """Return every passage sharing a term with the question, best first."""
        terms = query_terms(question)
        scored = [ScoredPassage(d.passage, self._score(d, terms)) for d in self._documents]
        return sorted((s for s in scored if s.score > 0), key=lambda s: s.score, reverse=True)

    def _score(self, doc: _Document, terms: list[str]) -> float:
        total = 0.0
        for term in terms:
            if count := doc.term_counts.get(term, 0):
                total += self._idf(term) * self._saturation(count, doc.length)
        return total * doc.passage.weight

    def _idf(self, term: str) -> float:
        n, df = len(self._documents), self._doc_freq[term]
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def _saturation(self, count: int, length: int) -> float:
        return count * (_K1 + 1) / (count + _K1 * (1 - _B + _B * length / self._avg_length))


def _document(passage: Passage) -> _Document:
    # Visible text counts twice, so answers favour passages that actually say the term.
    text = tokenize(passage.text)
    terms = [*text, *text, *tokenize(passage.keys), *tokenize(passage.source)]
    return _Document(passage, Counter(terms), len(terms))
