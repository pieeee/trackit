from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.orm import Session

from db import SessionLocal


@contextmanager
def session_scope() -> Iterator[Session]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
