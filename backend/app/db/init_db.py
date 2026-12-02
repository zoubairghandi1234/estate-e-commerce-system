"""Database bootstrap helpers.

The schema itself is managed by Alembic. This module is used by tests and
by development tooling that needs a clean database.
"""

from app.db.base import Base
from app.db.session import engine


def create_all() -> None:
    import app.models  # noqa: F401  (register all models)

    Base.metadata.create_all(bind=engine)


def drop_all() -> None:
    import app.models  # noqa: F401

    Base.metadata.drop_all(bind=engine)
