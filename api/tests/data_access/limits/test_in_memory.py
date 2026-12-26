from ask_api.data_access.limits.in_memory import InMemoryRateLimiter
from ask_api.shared.settings import RateLimitCfg


class _Clock:
    def __init__(self) -> None:
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


async def test_allows_up_to_the_limit_then_refuses() -> None:
    limiter = InMemoryRateLimiter(RateLimitCfg(questions=2, period_s=60), _Clock())
    assert [await limiter.allow("1.2.3.4") for _ in range(3)] == [True, True, False]


async def test_each_visitor_has_their_own_allowance() -> None:
    limiter = InMemoryRateLimiter(RateLimitCfg(questions=1, period_s=60), _Clock())
    assert await limiter.allow("1.2.3.4") and await limiter.allow("5.6.7.8")


async def test_allowance_returns_after_the_window() -> None:
    clock = _Clock()
    limiter = InMemoryRateLimiter(RateLimitCfg(questions=1, period_s=60), clock)
    await limiter.allow("1.2.3.4")
    clock.now = 59.0
    assert not await limiter.allow("1.2.3.4")
    clock.now = 60.0
    assert await limiter.allow("1.2.3.4")
