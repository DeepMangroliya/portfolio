"""The Ask route: one question in, a streamed, cited answer out."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from ask_api.presentation.api.guards import guard_question
from ask_api.presentation.resources import AppResources, get_resources
from ask_api.presentation.streaming.ask_stream import ask_sse

router = APIRouter(prefix="/api")


class AskBody(BaseModel):
    question: str = Field(min_length=1, max_length=300)


@router.post("/ask", dependencies=[Depends(guard_question)])
async def ask(body: AskBody, r: AppResources = Depends(get_resources)) -> StreamingResponse:
    return StreamingResponse(
        ask_sse(r.agent.ask_turn.run(body.question)),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
