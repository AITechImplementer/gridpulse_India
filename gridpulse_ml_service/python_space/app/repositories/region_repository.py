"""Data access for grid regions (Repository pattern)."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ingestion.regions import REGIONS, Region
from app.models.region import GridRegion


class RegionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_all(self) -> list[GridRegion]:
        result = await self.session.execute(select(GridRegion).order_by(GridRegion.code))
        return list(result.scalars().all())

    async def get(self, code: str) -> GridRegion | None:
        return await self.session.get(GridRegion, code.upper())

    async def upsert(self, region: Region) -> GridRegion:
        row = await self.get(region.code)
        if row is None:
            row = GridRegion(code=region.code)
            self.session.add(row)
        row.name = region.name
        row.city = region.city
        row.latitude = region.lat
        row.longitude = region.lon
        row.timezone = region.timezone
        row.states = list(region.states)
        return row

    async def ensure_defaults(self) -> int:
        """Idempotently insert/update the five RLDC regions."""
        for region in REGIONS.values():
            await self.upsert(region)
        await self.session.flush()
        return len(REGIONS)
