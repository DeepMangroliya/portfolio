"""Reply to greetings, thanks and "who are you" without searching or calling the model."""

from __future__ import annotations

import re

from ask_api.shared.settings import OwnerCfg

_GREETING = re.compile(
    r"^(hi+|hello|hey+|hiya|yo|namaste|good (morning|afternoon|evening|day))\b[\s!.,?]*(there|deep)?[\s!.,?]*$",
    re.I,
)
_THANKS = re.compile(r"^(thanks|thank you|thx|ty|cheers|great|nice|cool|awesome)\b[\s\w!.,]*$", re.I)
_WHO = re.compile(
    r"^(who are you|what are you|what is this|what can (i|you) (ask|do)|how can you help( me)?|what do you do here|help)\??$",
    re.I,
)
# "great, now tell me about his projects" starts like thanks but is a real question.
_MAX_THANKS_WORDS = 4


def reply_to_small_talk(question: str, owner: OwnerCfg) -> str | None:
    text = question.strip()
    if _GREETING.match(text):
        return (
            f"Hi, thanks for stopping by. I’m the assistant for {owner.first_name}’s portfolio. "
            "Ask about his work, results, projects or skills, or tap a suggestion above."
        )
    if _THANKS.match(text) and len(text.split()) <= _MAX_THANKS_WORDS:
        return f"You’re welcome. To get in touch with {owner.first_name}, email {owner.email}."
    if _WHO.match(text):
        return (
            f"I’m the assistant for {owner.first_name}’s portfolio. I answer questions about his work "
            "using only what’s on this site, and I show where each answer comes from."
        )
    return None
