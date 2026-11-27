"""Data access for persisted forecasts (Repository pattern)."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import func, insert, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.forecast import Forecast
from app.services.forecasting.base import ForecastOutput


class ForecastRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def save_output(self, region_code: str, generated_at: datetime, output: ForecastOutput) -> int:
        rows = [
            {
                "region_code": region_code,
                "generated_at": generated_at,
                "target_time": ts.to_pydatetime(),
                "horizon_step": i + 1,
                "predicted_intensity": float(v),
                "lower_bound": float(lo),
                "upper_bound": float(hi),
                "model_name": output.model_name,
                "model_version": output.model_version,
            }
            for i, (ts, v, lo, hi) in enumerate(zip(output.timestamps, output.values, output.lower, output.upper))
        ]
        if rows:
            await self.session.execute(insert(Forecast), rows)
        return len(rows)

    async def latest_run(self, region_code: str, model_name: str) -> list[Forecast]:
        latest = (
            select(func.max(Forecast.generated_at))
            .where(Forecast.region_code == region_code, Forecast.model_name == model_name)
            .scalar_subquery()
        )
        stmt = (
            select(Forecast)
            .where(
                Forecast.region_code == region_code,
                Forecast.model_name == model_name,
                Forecast.generated_at == latest,
            )
            .order_by(Forecast.target_time)
        )
        return list((await self.session.execute(stmt)).scalars().all())
