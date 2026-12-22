from ask_api.agent.retrieval.grounding import citations_for, select_evidence
from ask_api.agent.retrieval.keyword_index import ScoredPassage
from ask_api.shared.passages import Passage
from ask_api.shared.settings import RetrievalCfg

CFG = RetrievalCfg(min_score=2.0, keep_ratio=0.5, max_passages=3)


def _hit(source: str, score: float) -> ScoredPassage:
    return ScoredPassage(Passage("text", source, "/" + source), score)


def test_weak_best_match_means_not_covered() -> None:
    assert select_evidence([_hit("Projects › A", 1.0)], CFG) == []


def test_drops_passages_far_below_the_best() -> None:
    picked = select_evidence([_hit("Projects › A", 10), _hit("Projects › B", 4)], CFG)
    assert [p.passage.source for p in picked] == ["Projects › A"]


def test_prefers_one_passage_per_item_first() -> None:
    hits = [
        _hit("Work › C › NL2SQL › Results", 10),
        _hit("Work › C › NL2SQL › Summary", 9),
        _hit("Work › C › Agents", 8),
    ]
    picked = select_evidence(hits, CFG.model_copy(update={"max_passages": 2}))
    assert [p.passage.source for p in picked] == ["Work › C › NL2SQL › Results", "Work › C › Agents"]


def test_citations_are_numbered_from_one() -> None:
    assert [c.number for c in citations_for([_hit("A", 5), _hit("B", 4)])] == [1, 2]
