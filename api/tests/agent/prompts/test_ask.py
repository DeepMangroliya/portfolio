from ask_api.agent.prompts.ask import build_messages
from ask_api.agent.retrieval.keyword_index import ScoredPassage
from ask_api.shared.passages import Passage
from ask_api.shared.settings import OwnerCfg


def test_passages_are_numbered_and_the_rules_name_the_owner() -> None:
    evidence = [ScoredPassage(Passage("Saved $440K.", "Work › Charger", "/w"), 9.0)]
    system, user = build_messages("Results?", evidence, OwnerCfg())
    assert "Deep Mangroliya" in system["content"] and "ONLY" in system["content"]
    assert "[1] (Work › Charger) Saved $440K." in user["content"]
    assert user["content"].endswith("Question: Results?")
