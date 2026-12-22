"""Failures that cross layers."""

from __future__ import annotations


class ModelUnavailableError(Exception):
    """The language model refused, timed out or returned an error; callers fall back to quoting sources."""
