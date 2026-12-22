"""Choose the passages an answer may use: strong enough, close to the best match, and from varied sources."""

from __future__ import annotations

from ask_api.agent.retrieval.keyword_index import ScoredPassage
from ask_api.shared.passages import Citation
from ask_api.shared.settings import RetrievalCfg

_SOURCE_SEPARATOR = " › "


def select_evidence(results: list[ScoredPassage], cfg: RetrievalCfg) -> list[ScoredPassage]:
    """Return the passages to answer from, or none when the site doesn't cover the question.

    A first pass takes one passage per item (a project, or one workstream of a role), so an answer
    about results cites several jobs; a second pass fills the remaining slots from items already used.
    """
    if not results or results[0].score < cfg.min_score:
        return []
    strong = [r for r in results if r.score >= results[0].score * cfg.keep_ratio]
    picked: list[ScoredPassage] = []
    for allow_same_item in (False, True):
        for candidate in strong:
            if len(picked) < cfg.max_passages and _is_new(candidate, picked, allow_same_item):
                picked.append(candidate)
    return sorted(picked, key=lambda r: r.score, reverse=True)


def citations_for(evidence: list[ScoredPassage]) -> list[Citation]:
    return [Citation(i, e.passage.source, e.passage.href) for i, e in enumerate(evidence, start=1)]


def _is_new(candidate: ScoredPassage, picked: list[ScoredPassage], allow_same_item: bool) -> bool:
    sources = {p.passage.source for p in picked}
    items = {_item(p.passage.source) for p in picked}
    source = candidate.passage.source
    return source not in sources and (allow_same_item or _item(source) not in items)


def _item(source: str) -> str:
    # Work breadcrumbs are "Work › Company › Workstream", one level deeper than projects.
    depth = 3 if source.startswith("Work") else 2
    return _SOURCE_SEPARATOR.join(source.split(_SOURCE_SEPARATOR)[:depth])
