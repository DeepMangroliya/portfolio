from types import SimpleNamespace

import pytest

from ask_api.data_access.limits import workers_binding
from ask_api.data_access.limits.workers_binding import WorkersRateLimiter


class _Binding:
    def __init__(self, success: bool = True, error: Exception | None = None) -> None:
        self.success, self.error, self.keys = success, error, []

    async def limit(self, options: dict[str, str]) -> SimpleNamespace:
        if self.error:
            raise self.error
        self.keys.append(options["key"])
        return SimpleNamespace(success=self.success)


@pytest.fixture(autouse=True)
def _plain_python_requests(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(workers_binding, "to_js", lambda value: value)


async def test_passes_the_visitor_key_and_returns_the_verdict() -> None:
    binding = _Binding(success=False)
    assert not await WorkersRateLimiter(binding).allow("1.2.3.4")
    assert binding.keys == ["1.2.3.4"]


async def test_binding_failure_allows_the_question() -> None:
    assert await WorkersRateLimiter(_Binding(error=RuntimeError("binding down"))).allow("1.2.3.4")
