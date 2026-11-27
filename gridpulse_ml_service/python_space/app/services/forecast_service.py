"""Forecast orchestration: cache → (miss) history + weather → model → persist → cache.

Mirrors the design-doc sequence diagram (Generate Optimal Charging Schedule):
on a cache hit the stored series is returned immediately; on a miss the ML
engine predicts, the result is persisted, cached for 30 minutes and returned.
"""
from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
from typing import Any

import numpy as np
import pandas as pd
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.config import Settings
from app.ingestion.regions import Region, get_region
from app.ml.serve import ModelServer
from app.repositories.carbon_repository import CarbonRepository
from app.repositories.forecast_repository import ForecastRepository
from app.services.cache_service import CacheService
from app.services.carbon_calculator import intensity_band
from app.services.freshness import build_freshness
from app.services.weather_service import WeatherService
from app.utils.exceptions import DataUnavailableError
from app.utils.logging import get_logger
from app.utils.time import SLOT, ceil_to_slot, utcnow

log = get_logger(__name__)

# Two spare intervals so a cached forecast still covers the full horizon
# until its 30-minute TTL expires.
EXTRA_STEPS = 2
HISTORY_DAYS = 8
_LOCKS: dict[str, asyncio.Lock] = {}


def _lock_for(key: str) -> asyncio.Lock:
    lock = _LOCKS.get(key)
    if lock is None:
        lock = _LOCKS[key] = asyncio.Lock()
    return lock


class ForecastService:
    def __init__(
        self,
        session: AsyncSession,
        cache: CacheService,
        model_server: ModelServer,
        weather: WeatherService,
        settings: Settings,
    ) -> None:
        self.session = session
        self.carbon_repo = CarbonRepository(session)
        self.forecast_repo = ForecastRepository(session)
        self.cache = cache
        self.model_server = model_server
        self.weather = weather
        self.settings = settings

    async def get_forecast(self, region_code: str, hours: int | None = None, model: str | None = None) -> dict:
        region = get_region(region_code)
        hours = min(hours or self.settings.forecast_horizon_hours, self.settings.forecast_horizon_hours)
        name = self.model_server.resolve_name(model)
        self.model_server.get(name)  # fail fast with 503 if the model is not loaded
        key = self.cache.forecast_key(region.code, name)

        payload = await self.cache.get_json(key)
        cached = payload is not None
        if payload is None:
            async with _lock_for(key):  # stampede protection: one generation per key per instance
                payload = await self.cache.get_json(key)
                cached = payload is not None
                if payload is None:
                    payload = await self._generate(region, name)
                    await self.cache.set_json(key, payload, self.settings.forecast_cache_ttl_seconds)
        return self._present(payload, hours, cached)

    async def _generate(self, region: Region, model_name: str) -> dict[str, Any]:
        now = utcnow()
        first_slot = ceil_to_slot(now)
        history = await self.carbon_repo.frame(
            region.code, start=now - timedelta(days=HISTORY_DAYS), real_only=self.settings.prefer_real_data
        )
        if history.empty:
            raise DataUnavailableError(
                f"No observations stored for {region.code}. Run ingestion (POST /api/v1/admin/ingest)."
            )
        history = history[history["timestamp"] < pd.Timestamp(first_slot)]
        latest: datetime = history["timestamp"].max().to_pydatetime()
        gap_steps = max(0, int((first_slot - latest) / SLOT) - 1)
        if gap_steps > self.settings.max_forecast_gap_hours * 2:
            raise DataUnavailableError(
                f"Latest observation for {region.code} is {gap_steps / 2:.1f} h old; refusing to forecast. "
                "Run ingestion to refresh data.",
                details={"latest_observation": latest.isoformat()},
            )

        steps = gap_steps + self.settings.forecast_steps + EXTRA_STEPS
        index = pd.date_range(pd.Timestamp(latest) + SLOT, periods=steps, freq="30min", name="timestamp")
        weather, weather_source = await self.weather.get_frame(region.code, index)
        hist = history.set_index("timestamp").drop(columns=["region_code", "source"])

        output = await run_in_threadpool(self.model_server.predict, hist, weather, region.code, model_name)
        output = output.tail(self.settings.forecast_steps + EXTRA_STEPS)

        try:
            await self.forecast_repo.save_output(region.code, now, output)
            await self.session.commit()
        except Exception as exc:  # noqa: BLE001 - persistence is best-effort; serving matters more
            await self.session.rollback()
            log.warning("forecast_persist_failed", region=region.code, error=str(exc))

        log.info(
            "forecast_generated",
            region=region.code,
            model=output.model_name,
            version=output.model_version,
            steps=len(output.values),
            gap_steps=gap_steps,
            weather_source=weather_source,
        )
        return {
            "region_code": region.code,
            "region_name": region.name,
            "generated_at": now.isoformat(),
            "model": {"name": output.model_name, "version": output.model_version},
            "weather_source": weather_source,
            "latest_observation": latest.isoformat(),
            "points": [
                {
                    "timestamp": ts.isoformat(),
                    "intensity": round(float(v), 2),
                    "lower_bound": round(float(lo), 2),
                    "upper_bound": round(float(hi), 2),
                }
                for ts, v, lo, hi in zip(output.timestamps, output.values, output.lower, output.upper)
            ],
        }

    def _present(self, payload: dict[str, Any], hours: int, cached: bool) -> dict[str, Any]:
        first_slot = ceil_to_slot(utcnow())
        points = [p for p in payload["points"] if datetime.fromisoformat(p["timestamp"]) >= first_slot]
        points = points[: hours * 2]
        if not points:
            raise DataUnavailableError("Forecast is empty for the requested window")
        for p in points:
            p["band"] = intensity_band(p["intensity"])
        values = np.array([p["intensity"] for p in points])
        return {
            "region_code": payload["region_code"],
            "region_name": payload["region_name"],
            "generated_at": payload["generated_at"],
            "horizon_hours": len(points) / 2,
            "interval_minutes": 30,
            "unit": "gCO2eq/kWh",
            "confidence_level": 0.95,
            "model": payload["model"],
            "weather_source": payload["weather_source"],
            "freshness": build_freshness(payload.get("latest_observation"), self.settings.stale_data_minutes),
            "cached": cached,
            "count": len(points),
            "summary": {
                "min_intensity": round(float(values.min()), 2),
                "max_intensity": round(float(values.max()), 2),
                "mean_intensity": round(float(values.mean()), 2),
                "greenest_slot": points[int(values.argmin())]["timestamp"],
                "dirtiest_slot": points[int(values.argmax())]["timestamp"],
            },
            "points": points,
        }
