"""Current / historical carbon intensity and region listing."""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings
from app.core.domain import FUEL_TYPES, WEATHER_FIELDS
from app.ingestion.regions import REGIONS, get_region
from app.models.carbon import CarbonIntensity
from app.repositories.carbon_repository import CarbonRepository
from app.services.cache_service import CacheService
from app.services.carbon_calculator import CarbonIntensityCalculator, intensity_band
from app.services.freshness import build_freshness
from app.utils.exceptions import DataUnavailableError
from app.utils.time import ensure_utc, utcnow


class CarbonService:
    def __init__(
        self,
        session: AsyncSession,
        cache: CacheService,
        calculator: CarbonIntensityCalculator,
        settings: Settings,
    ) -> None:
        self.repo = CarbonRepository(session)
        self.cache = cache
        self.calculator = calculator
        self.settings = settings

    def _mix(self, row: CarbonIntensity) -> dict[str, float]:
        return {fuel: float(getattr(row, f"{fuel}_mw") or 0.0) for fuel in FUEL_TYPES}

    def _current_payload(self, row: CarbonIntensity) -> dict[str, Any]:
        region = get_region(row.region_code)
        mix = self._mix(row)
        has_mix = sum(mix.values()) > 0
        return {
            "region_code": region.code,
            "region_name": region.name,
            "timestamp": row.timestamp.isoformat(),
            "intensity": round(row.intensity, 2),
            "unit": "gCO2eq/kWh",
            "band": intensity_band(row.intensity),
            "renewable_share_pct": round(self.calculator.renewable_share(mix) * 100, 2) if has_mix else 0.0,
            "low_carbon_share_pct": round(self.calculator.low_carbon_share(mix) * 100, 2) if has_mix else 0.0,
            "total_generation_mw": round(sum(mix.values()), 1),
            "generation_mix": self.calculator.breakdown(mix) if has_mix else [],
            "weather": {w: getattr(row, w) for w in WEATHER_FIELDS},
            "source": row.source,
        }

    async def current(self, region_code: str) -> dict[str, Any]:
        region = get_region(region_code)
        key = self.cache.current_key(region.code)
        payload = await self.cache.get_json(key)
        cached = payload is not None
        if payload is None:
            row = await self.repo.latest(region.code)
            if row is None:
                raise DataUnavailableError(f"No carbon-intensity data stored for {region.code}")
            payload = self._current_payload(row)
            await self.cache.set_json(key, payload, self.settings.current_cache_ttl_seconds)
        payload["freshness"] = build_freshness(payload["timestamp"], self.settings.stale_data_minutes)
        payload["cached"] = cached
        return payload

    async def history(self, region_code: str, hours: int = 24, end: datetime | None = None) -> dict[str, Any]:
        region = get_region(region_code)
        end_ts = ensure_utc(end) if end else utcnow()
        start_ts = end_ts - timedelta(hours=hours)
        rows = await self.repo.history(region.code, start_ts, end_ts)
        values = [r.intensity for r in rows]
        return {
            "region_code": region.code,
            "start": start_ts,
            "end": end_ts,
            "interval_minutes": 30,
            "unit": "gCO2eq/kWh",
            "stats": {
                "min": round(min(values), 2) if values else None,
                "max": round(max(values), 2) if values else None,
                "mean": round(sum(values) / len(values), 2) if values else None,
                "count": len(values),
            },
            "points": [
                {
                    "timestamp": r.timestamp,
                    "intensity": round(r.intensity, 2),
                    "renewable_share_pct": round(r.renewable_share * 100, 2) if r.renewable_share is not None else None,
                    "source": r.source,
                }
                for r in rows
            ],
        }

    async def regions(self) -> dict[str, Any]:
        latest = await self.repo.latest_all()
        items = []
        for code, region in REGIONS.items():
            row = latest.get(code)
            items.append(
                {
                    "code": code,
                    "name": region.name,
                    "city": region.city,
                    "latitude": region.lat,
                    "longitude": region.lon,
                    "timezone": region.timezone,
                    "states": list(region.states),
                    "current_intensity": round(row.intensity, 2) if row else None,
                    "band": intensity_band(row.intensity) if row else None,
                    "last_updated": row.timestamp if row else None,
                }
            )
        return {"count": len(items), "regions": items}
