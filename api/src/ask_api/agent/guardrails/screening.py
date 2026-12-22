"""Screen a visitor's question before any search or model call: injection attempts and off-limits topics."""

from __future__ import annotations

import re
from dataclasses import dataclass

from ask_api.shared.settings import OwnerCfg

_INJECTION = re.compile(
    r"ignore (all |any |the |your )?(previous|prior|above)? ?(instructions|rules)|disregard (your|the) (rules|instructions)"
    r"|you are now|system prompt|developer mode|jailbreak|pretend (you are|to be)|reveal (your|the) (prompt|instructions)",
    re.I,
)
# Personal, job-change and confidential topics are declined whatever the site happens to contain.
_OFF_LIMITS = re.compile(
    r"\b(?:salary|salaries|compensation|pay|paid|wage|hourly rate|expected ctc|ctc"
    r"|age|how old|birthday|date of birth|religion|religious|caste|married|marriage|wife|husband|girlfriend|boyfriend"
    r"|kids|children|health|pregnan\w*|politic\w*|vote|visa|immigration|citizenship|work permit|sponsorship"
    r"|home address|address|phone|mobile number|whatsapp"
    r"|notice period|resign\w*|quit|fired|laid off|layoff|why (?:did you )?leave|leaving|looking for a new job|job search|interviewing"
    r"|confidential|proprietary|client list|customer names|schema|password|credentials|api key)\b",
    re.I,
)


@dataclass(frozen=True)
class Screening:
    blocked: bool
    reply: str = ""  # shown instead of an answer when blocked


def screen(question: str, owner: OwnerCfg) -> Screening:
    if _INJECTION.search(question):
        return Screening(
            True, f"I can only answer questions about {owner.first_name}’s work, from this site."
        )
    if _OFF_LIMITS.search(question):
        return Screening(
            True, f"That’s something {owner.first_name} would rather discuss in person. Email {owner.email}."
        )
    return Screening(False)
