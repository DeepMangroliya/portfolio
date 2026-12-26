"""The interface every request rate limiter implements."""

from __future__ import annotations

from typing import Protocol


class RateLimiter(Protocol):
    """Decides whether one more question from a visitor is allowed right now."""

    async def allow(self, key: str) -> bool: ...
