"""Ask API configuration: one pydantic-settings model, overridable by ``ASK_*`` environment variables.

Defaults point at production (the Workers AI binding); local development overrides them in ``.env``.
"""

from __future__ import annotations

from pydantic import BaseModel, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class OwnerCfg(BaseModel):
    """Whose portfolio this is; used in replies and in the model's instructions."""

    name: str = "Deep Mangroliya"
    email: str = "mangroliyadeep@gmail.com"

    @property
    def first_name(self) -> str:
        return self.name.split()[0]


class ModelCfg(BaseModel):
    """Which open model writes answers, and where it runs."""

    # Empty means the Workers AI binding; local: http://localhost:11434/v1 (any OpenAI-compatible server).
    base_url: str = ""
    name: str = "@cf/meta/llama-3.3-70b-instruct-fp8-fast"  # local: qwen2.5:3b
    # For a hosted model API that requires a key; set it as a secret, never in config files.
    api_key: SecretStr = SecretStr("")
    # Answers are 1 to 3 sentences; the cap stops a runaway reply from using the free allowance.
    max_tokens: int = 300
    temperature: float = 0.2
    timeout_s: float = 30.0

    @property
    def chat_url(self) -> str:
        return self.base_url.rstrip("/") + "/chat/completions"


class RetrievalCfg(BaseModel):
    """Keyword search and the evidence gate; tuned on the site's own question set."""

    # Below this best BM25 score the site is treated as not covering the question.
    min_score: float = 2.2
    # Passages scoring under this share of the best one are off-topic and dropped.
    keep_ratio: float = 0.5
    max_passages: int = 6


class RateLimitCfg(BaseModel):
    """Questions allowed per visitor when no Workers rate limit binding is present (local runs, Docker).

    On Workers the ``ASK_LIMITER`` binding in wrangler.jsonc enforces the limit instead.
    """

    questions: int = 10
    period_s: int = 60


class AskSettings(BaseSettings):
    """All settings. Invalid values fail at startup, not on the first request."""

    model_config = SettingsConfigDict(env_prefix="ASK_", env_nested_delimiter="__", env_file=".env")

    owner: OwnerCfg = OwnerCfg()
    model: ModelCfg = ModelCfg()
    retrieval: RetrievalCfg = RetrievalCfg()
    rate_limit: RateLimitCfg = RateLimitCfg()
    cors_origins: list[str] = ["https://deepmangroliya.com"]  # local: ["http://localhost:4321"]
