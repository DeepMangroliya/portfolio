"""Per-visitor rate limit through the Worker's rate limit binding, shared across all Worker instances."""

from __future__ import annotations

import logging
from typing import Any

from ask_api.data_access.model.workers_ai_binding import to_js

log = logging.getLogger(__name__)


class WorkersRateLimiter:
    def __init__(self, binding: Any) -> None:
        self._binding = binding

    async def allow(self, key: str) -> bool:
        """Ask the binding; if it fails, allow the question so an outage never blocks real visitors."""
        try:
            outcome = await self._binding.limit(to_js({"key": key}))
            return bool(outcome.success)
        except Exception as exc:  # the binding raises JavaScript errors, which share no Python base class
            log.warning("Rate limit check failed, allowing the request: %s", exc)
            return True
