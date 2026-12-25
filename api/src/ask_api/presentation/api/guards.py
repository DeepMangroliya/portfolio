"""Checks every question passes before any search or model call: it comes from the site, within the rate limit."""

from __future__ import annotations

from fastapi import Depends, HTTPException, Request

from ask_api.presentation.resources import AppResources, get_resources

_RETRY_AFTER_S = "60"


async def guard_question(request: Request, r: AppResources = Depends(get_resources)) -> None:
    """Reject requests from other origins, then visitors over the rate limit.

    Raises:
        HTTPException: 403 for an origin that is not the site, 429 when the visitor is over the limit.
    """
    if request.headers.get("origin") not in r.settings.cors_origins:
        raise HTTPException(status_code=403, detail="Ask only from the site")
    if not await r.data.limiter.allow(_visitor(request)):
        raise HTTPException(
            status_code=429,
            detail="Too many questions; try again in a minute",
            headers={"Retry-After": _RETRY_AFTER_S},
        )


def _visitor(request: Request) -> str:
    """The visitor's IP address.

    On Workers, Cloudflare sets ``CF-Connecting-IP`` itself, so it cannot be forged. Elsewhere any client
    could send that header to get a fresh allowance per request, so the connection's own address is used.
    """
    on_workers = request.app.state.limit_binding is not None
    if on_workers and (ip := request.headers.get("cf-connecting-ip")):
        return ip
    return request.client.host if request.client else "unknown"
