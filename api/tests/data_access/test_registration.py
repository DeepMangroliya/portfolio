import pytest

from ask_api.data_access.model.client import ChatModelClient
from ask_api.data_access.model.workers_ai_binding import WorkersAIBindingClient
from ask_api.data_access.registration import build_model
from ask_api.shared.settings import ModelCfg


def test_configured_server_wins() -> None:
    assert isinstance(build_model(ModelCfg(base_url="http://localhost:11434/v1"), object()), ChatModelClient)


def test_binding_is_used_on_workers() -> None:
    assert isinstance(build_model(ModelCfg(), object()), WorkersAIBindingClient)


def test_no_model_fails_at_startup() -> None:
    with pytest.raises(ValueError, match="BASE_URL"):
        build_model(ModelCfg())
