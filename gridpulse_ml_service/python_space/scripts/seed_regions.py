"""Create tables (if needed) and upsert the 5 RLDC grid regions.

Usage:  python scripts/seed_regions.py
"""
from __future__ import annotations

import asyncio

import _common  # noqa: F401

from app.config import get_settings
from app.db.session import Database
from app.repositories.region_repository import RegionRepository


async def main() -> None:
    db = Database(get_settings())
    try:
        await db.create_all()
        async with db.session() as session:
            n = await RegionRepository(session).ensure_defaults()
            regions = await RegionRepository(session).list_all()
        print(f"Seeded {n} regions:")
        for r in regions:
            print(f"  {r.code:<4} {r.name:<22} {r.city:<10} ({r.latitude}, {r.longitude}) {r.timezone}")
    finally:
        await db.dispose()


if __name__ == "__main__":
    asyncio.run(main())
