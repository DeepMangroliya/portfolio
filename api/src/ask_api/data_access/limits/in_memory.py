"""Per-visitor rate limit kept in process memory, for runs without the Workers binding."""

from __future__ import annotations

import time
from collections import deque
from collections.abc import Callable

from ask_api.shared.settings import RateLimitCfg


class InMemoryRateLimiter:
    """Allows ``questions`` per visitor in any rolling ``period_s`` window."""

    def __init__(self, cfg: RateLimitCfg, clock: Callable[[], float] = time.monotonic) -> None:
        self._cfg = cfg
        self._clock = clock
        self._seen: dict[str, deque[float]] = {}

    async def allow(self, key: str) -> bool:
        now = self._clock()
        window = self._seen.setdefault(key, deque())
        while window and now - window[0] >= self._cfg.period_s:
            window.popleft()
        if len(window) >= self._cfg.questions:
            return False
        window.append(now)
        return True
