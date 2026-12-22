from collections.abc import AsyncIterator

from ask_api.agent.guardrails.citation_check import drop_unknown_citations


async def _chunks(*parts: str) -> AsyncIterator[str]:
    for part in parts:
        yield part


async def _run(*parts: str, count: int = 2) -> str:
    return "".join([t async for t in drop_unknown_citations(_chunks(*parts), count)])


async def test_keeps_real_citations_and_drops_made_up_ones() -> None:
    assert await _run("Saved $440K [1]. Built agents [4].") == "Saved $440K [1]. Built agents ."


async def test_handles_markers_split_across_chunks() -> None:
    assert await _run("Done [", "2", "] and [", "9", "].") == "Done [2] and ."


async def test_ordinary_brackets_pass_through() -> None:
    assert await _run("Uses [RAG] and lists [a, b, c, d].") == "Uses [RAG] and lists [a, b, c, d]."
