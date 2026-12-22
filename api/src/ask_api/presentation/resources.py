"""Everything the routes need, built once at startup and reached through ``request.app.state.resources``."""

from __future__ import annotations

from dataclasses import dataclass

from fastapi import Request

from ask_api.agent.registration import AgentServices
from ask_api.data_access.registration import DataAccess
from ask_api.shared.settings import AskSettings


@dataclass
class AppResources:
    settings: AskSettings
    data: DataAccess
    agent: AgentServices


def get_resources(request: Request) -> AppResources:
    resources: AppResources = request.app.state.resources
    return resources
