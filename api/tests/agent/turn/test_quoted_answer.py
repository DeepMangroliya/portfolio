from ask_api.agent.retrieval.keyword_index import ScoredPassage
from ask_api.agent.turn.quoted_answer import quote_evidence
from ask_api.shared.passages import Passage


def test_quotes_at_most_three_passages_with_citations() -> None:
    evidence = [ScoredPassage(Passage(f"Fact {i}. More detail here.", f"S{i}", "/"), 1.0) for i in range(5)]
    answer = quote_evidence(evidence)
    assert answer.count("[") == 3 and answer.startswith("Fact 0.")


def test_keeps_decimal_numbers_whole() -> None:
    evidence = [ScoredPassage(Passage("Answers in 4.8s typical. More detail " + "x" * 300, "S", "/"), 1.0)]
    assert quote_evidence(evidence).startswith("Answers in 4.8s typical. [1]")
