import pytest

from ask_api.agent.turn.small_talk import reply_to_small_talk
from ask_api.shared.settings import OwnerCfg


@pytest.mark.parametrize("text", ["Hi", "hello!", "thanks", "Who are you?", "How can you help?"])
def test_small_talk_gets_a_reply(text: str) -> None:
    assert reply_to_small_talk(text, OwnerCfg())


def test_real_question_after_thanks_is_not_small_talk() -> None:
    assert reply_to_small_talk("great, now tell me about his projects please", OwnerCfg()) is None
