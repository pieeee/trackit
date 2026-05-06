from collections.abc import Iterator
from contextlib import contextmanager

from fastapi import HTTPException


@contextmanager
def translate_http_errors() -> Iterator[None]:
    """Catch service-layer HTTPException and re-raise as ValueError.

    FastMCP serializes ValueError into a clean MCP error response, giving the
    agent the same `detail` string the HTTP API returns.
    """
    try:
        yield
    except HTTPException as e:
        raise ValueError(e.detail) from e
