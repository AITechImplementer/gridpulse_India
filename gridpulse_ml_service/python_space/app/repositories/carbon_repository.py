"""Data access for carbon-intensity observations (Repository pattern)."""
from __future__ import annotations

from datetime import datetime
from typing import Any

import numpy as np
import pandas as pd
from sqlalchemy import func, insert, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.domain import FUEL_TYPES, WEATHER_FIELDS
from app.models.carbon import CarbonIntensity

FUEL_COLUMNS = {fuel: f"{fuel}_mw" for fuel in FUEL_TYPES}
REAL_SOURCES = ("cea", "grid_india")
FRAME_COLUMNS = ["timestamp", "region_code", "intensity", *FUEL_TYPES, *WEATHER_FIELDS, "source"]


class CarbonRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ----------------------------------------------------------- reads
    async def latest(self, region_code: str) -> CarbonIntensity | None:
        stmt = (
            select(CarbonIntensity)
            .where(CarbonIntensity.region_code == region_code)
            .order_by(CarbonIntensity.timestamp.desc())
            .limit(1)
        )
        return (await self.session.execute(stmt)).scalar_one_or_none()

    async def latest_all(self) -> dict[str, CarbonIntensity]:
        latest_ts = (
            select(CarbonIntensity.region_code, func.max(CarbonIntensity.timestamp).label("ts"))
            .group_by(CarbonIntensity.region_code)
            .subquery()
        )
        stmt = select(CarbonIntensity).join(
            latest_ts,
            (CarbonIntensity.region_code == latest_ts.c.region_code) & (CarbonIntensity.timestamp == latest_ts.c.ts),
        )
        rows = (await self.session.execute(stmt)).scalars().all()
        return {r.region_code: r for r in rows}

    async def latest_timestamps(self) -> dict[str, datetime]:
        stmt = select(CarbonIntensity.region_code, func.max(CarbonIntensity.timestamp)).group_by(
            CarbonIntensity.region_code
        )
        result = await self.session.execute(stmt)
        from app.utils.time import ensure_utc

        return {code: ensure_utc(ts) for code, ts in result.all() if ts is not None}

    async def history(
        self, region_code: str, start: datetime, end: datetime, limit: int = 5000
    ) -> list[CarbonIntensity]:
        stmt = (
            select(CarbonIntensity)
            .where(
                CarbonIntensity.region_code == region_code,
                CarbonIntensity.timestamp >= start,
                CarbonIntensity.timestamp <= end,
            )
            .order_by(CarbonIntensity.timestamp.asc())
            .limit(limit)
        )
        return list((await self.session.execute(stmt)).scalars().all())

    async def frame(
        self,
        region_code: str | None = None,
        start: datetime | None = None,
        end: datetime | None = None,
        real_only: bool = False,
    ) -> pd.DataFrame:
        """Observations as a DataFrame (fuel columns named by fuel, MW)."""
        cols = [
            CarbonIntensity.timestamp,
            CarbonIntensity.region_code,
            CarbonIntensity.intensity,
            *[getattr(CarbonIntensity, FUEL_COLUMNS[f]) for f in FUEL_TYPES],
            *[getattr(CarbonIntensity, w) for w in WEATHER_FIELDS],
            CarbonIntensity.source,
        ]
        stmt = select(*cols)
        if region_code:
            stmt = stmt.where(CarbonIntensity.region_code == region_code)
        if start is not None:
            stmt = stmt.where(CarbonIntensity.timestamp >= start)
        if end is not None:
            stmt = stmt.where(CarbonIntensity.timestamp <= end)
        stmt = stmt.order_by(CarbonIntensity.region_code, CarbonIntensity.timestamp)
        rows = (await self.session.execute(stmt)).all()
        df = pd.DataFrame(rows, columns=FRAME_COLUMNS)
        if real_only and not df.empty:
            # Once a region has real observations, drop its synthetic/mock rows entirely.
            real = df["source"].isin(REAL_SOURCES)
            has_real = df.loc[real, "region_code"].unique()
            df = df[real | ~df["region_code"].isin(has_real)].reset_index(drop=True)
        if not df.empty:
            df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)
        return df

    async def count(self, region_code: str | None = None) -> int:
        stmt = select(func.count()).select_from(CarbonIntensity)
        if region_code:
            stmt = stmt.where(CarbonIntensity.region_code == region_code)
        return int((await self.session.execute(stmt)).scalar_one())

    # ---------------------------------------------------------- writes
    async def upsert(self, values: dict[str, Any]) -> CarbonIntensity:
        """Insert or update the observation for (region_code, timestamp). Dialect-agnostic."""
        stmt = select(CarbonIntensity).where(
            CarbonIntensity.region_code == values["region_code"],
            CarbonIntensity.timestamp == values["timestamp"],
        )
        row = (await self.session.execute(stmt)).scalar_one_or_none()
        if row is None:
            row = CarbonIntensity(**values)
            self.session.add(row)
        else:
            for key, value in values.items():
                setattr(row, key, value)
        await self.session.flush()
        return row

    async def bulk_insert(self, rows: list[dict[str, Any]], chunk_size: int = 1000) -> int:
        for i in range(0, len(rows), chunk_size):
            await self.session.execute(insert(CarbonIntensity), rows[i : i + chunk_size])
        return len(rows)

    # --------------------------------------------------------- mapping
    @staticmethod
    def frame_to_rows(df: pd.DataFrame, source: str) -> list[dict[str, Any]]:
        """Synthetic/ingested DataFrame (fuel-named columns) → ORM insert dicts."""
        rows: list[dict[str, Any]] = []
        for rec in df.to_dict(orient="records"):
            fuels = {FUEL_COLUMNS[f]: float(rec.get(f, 0.0) or 0.0) for f in FUEL_TYPES}
            total = float(rec.get("total") or sum(fuels.values()))
            renew = rec.get("renewable_share")
            row = {
                "region_code": rec["region_code"],
                "timestamp": pd.Timestamp(rec["timestamp"]).to_pydatetime(),
                "intensity": float(rec["intensity"]),
                **fuels,
                "total_mw": total,
                "renewable_share": None if renew is None or (isinstance(renew, float) and np.isnan(renew))
                else float(renew),
                "source": source,
            }
            for w in WEATHER_FIELDS:
                v = rec.get(w)
                row[w] = None if v is None or (isinstance(v, float) and np.isnan(v)) else float(v)
            rows.append(row)
        return rows
