from ask_api.agent.retrieval.keyword_index import KeywordIndex
from ask_api.shared.passages import Passage


def test_best_match_first_and_misses_dropped() -> None:
    index = KeywordIndex(
        [
            Passage("Built an NL2SQL agent for dispatchers.", "Work › A", "/a"),
            Passage("Taught chemistry for the JEE.", "About › Teaching", "/b"),
        ]
    )
    results = index.search("How did you build the NL2SQL agent?")
    assert [r.passage.href for r in results] == ["/a"]


def test_weight_breaks_ties() -> None:
    index = KeywordIndex(
        [
            Passage("Kafka pipelines.", "Projects › X", "/low", weight=1.0),
            Passage("Kafka pipelines.", "Projects › Y", "/high", weight=2.0),
        ]
    )
    assert index.search("kafka")[0].passage.href == "/high"
