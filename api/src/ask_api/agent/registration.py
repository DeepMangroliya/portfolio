"""Build the agent's long-lived services once, from settings and the data-access objects."""

from __future__ import annotations

from dataclasses import dataclass

from ask_api.agent.retrieval.keyword_index import KeywordIndex
from ask_api.agent.turn.ask_turn import AskTurn
from ask_api.data_access.registration import DataAccess
from ask_api.shared.settings import AskSettings


@dataclass
class AgentServices:
    ask_turn: AskTurn


def build_agent_services(settings: AskSettings, data: DataAccess) -> AgentServices:
    index = KeywordIndex(data.passages)
    return AgentServices(AskTurn(index, data.model, settings.owner, settings.retrieval))
