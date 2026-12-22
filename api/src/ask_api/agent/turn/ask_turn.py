"""One Ask turn: screen, search, then stream a grounded answer, quoting the sources if the model fails."""

from __future__ import annotations

import logging
import time
from collections.abc import AsyncIterator

from ask_api.agent.guardrails.citation_check import drop_unknown_citations
from ask_api.agent.guardrails.screening import screen
from ask_api.agent.prompts.ask import build_messages
from ask_api.agent.retrieval.grounding import citations_for, select_evidence
from ask_api.agent.retrieval.keyword_index import KeywordIndex, ScoredPassage
from ask_api.agent.turn.ask_events import AnswerMode, AskEvent, SourcesFound, TextDelta, TurnDone
from ask_api.agent.turn.quoted_answer import quote_evidence
from ask_api.agent.turn.small_talk import reply_to_small_talk
from ask_api.shared.chat import ChatModel
from ask_api.shared.exceptions import ModelUnavailableError
from ask_api.shared.settings import OwnerCfg, RetrievalCfg

logger = logging.getLogger(__name__)


class AskTurn:
    def __init__(
        self, index: KeywordIndex, model: ChatModel, owner: OwnerCfg, retrieval: RetrievalCfg
    ) -> None:
        self._index = index
        self._model = model
        self._owner = owner
        self._retrieval = retrieval

    async def run(self, question: str) -> AsyncIterator[AskEvent]:
        started = time.monotonic()
        if (reply := self._reply_without_search(question)) is not None:
            yield TextDelta(reply)
            yield _done("direct", started)
        elif not (evidence := select_evidence(self._index.search(question), self._retrieval)):
            yield TextDelta(self._not_covered())
            yield _done("direct", started)
        else:
            yield SourcesFound(citations_for(evidence))
            async for event in self._answer(question, evidence, started):
                yield event

    def _reply_without_search(self, question: str) -> str | None:
        screening = screen(question, self._owner)
        return screening.reply if screening.blocked else reply_to_small_talk(question, self._owner)

    def _not_covered(self) -> str:
        return (
            f"This site doesn’t cover that, and I’d rather not guess. "
            f"You can ask {self._owner.first_name} directly at {self._owner.email}."
        )

    async def _answer(
        self, question: str, evidence: list[ScoredPassage], started: float
    ) -> AsyncIterator[AskEvent]:
        mode: AnswerMode = "model"
        wrote_any = False
        try:
            answer = self._model.stream(build_messages(question, evidence, self._owner))
            async for text in drop_unknown_citations(answer, len(evidence)):
                wrote_any = True
                yield TextDelta(text)
        except ModelUnavailableError:
            logger.warning("model unavailable; quoting sources instead", exc_info=True)
            # Mid-answer failures keep the partial answer; appending quotes would repeat it.
            if not wrote_any:
                mode = "quoted"
                yield TextDelta(quote_evidence(evidence))
        yield _done(mode, started)


def _done(mode: AnswerMode, started: float) -> TurnDone:
    return TurnDone(mode, round((time.monotonic() - started) * 1000))
