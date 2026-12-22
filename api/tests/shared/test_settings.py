from ask_api.shared.settings import ModelCfg, OwnerCfg


def test_default_model_runs_on_the_workers_ai_binding() -> None:
    cfg = ModelCfg()
    assert cfg.base_url == "" and cfg.name.startswith("@cf/")


def test_local_model_url() -> None:
    assert (
        ModelCfg(base_url="http://localhost:11434/v1/").chat_url
        == "http://localhost:11434/v1/chat/completions"
    )


def test_first_name() -> None:
    assert OwnerCfg().first_name == "Deep"
