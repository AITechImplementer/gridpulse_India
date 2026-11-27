"""Async engine / session management."""
from __future__ import annotations

import ssl
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine

from app.config import Settings
from app.db.base import Base
from app.utils.logging import get_logger

log = get_logger(__name__)


def build_engine_args(settings: Settings) -> tuple[str, dict[str, Any]]:
    """Translate the configured URL into (url, engine kwargs) for the async driver.

    asyncpg does not understand libpq's ``sslmode`` query parameter, so it is
    converted to the ``ssl`` connect argument.
    """
    url = make_url(settings.resolved_database_url)
    kwargs: dict[str, Any] = {"pool_pre_ping": True}
    if url.get_backend_name() == "sqlite":
        kwargs = {"connect_args": {"timeout": 30}}
        return url.render_as_string(hide_password=False), kwargs

    query = dict(url.query)
    sslmode = query.pop("sslmode", None)
    connect_args: dict[str, Any] = {}
    if sslmode in ("require", "prefer", "allow"):
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        connect_args["ssl"] = ctx
    elif sslmode in ("verify-ca", "verify-full"):
        connect_args["ssl"] = ssl.create_default_context()
    elif sslmode == "disable":
        connect_args["ssl"] = False
    url = url.set(query=query)
    kwargs.update(
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_recycle=1800,
        connect_args=connect_args,
    )
    return url.render_as_string(hide_password=False), kwargs


class Database:
    """Owns the async engine and session factory for the process lifetime."""

    def __init__(self, settings: Settings) -> None:
        url, kwargs = build_engine_args(settings)
        self.backend = make_url(url).get_backend_name()
        self.engine: AsyncEngine = create_async_engine(url, **kwargs)
        self.session_factory = async_sessionmaker(self.engine, expire_on_commit=False, class_=AsyncSession)

    async def create_all(self) -> None:
        import app.models  # noqa: F401  (register ORM classes on the metadata)

        async with self.engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        log.info("db_tables_ensured", backend=self.backend)

    async def ping(self) -> bool:
        async with self.engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        return True

    @asynccontextmanager
    async def session(self) -> AsyncIterator[AsyncSession]:
        """Transactional scope: commit on success, rollback on error."""
        async with self.session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    async def dispose(self) -> None:
        await self.engine.dispose()
