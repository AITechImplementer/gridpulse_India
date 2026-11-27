"""Ingestion pipeline: fetch → parse → compute intensity → store → refresh cache.

Designed to be triggered once per run by an external scheduler (e.g. Cloud
Scheduler every 15–30 min calling ``POST /api/v1/admin/ingest``) — there is no
in-process loop, so it is safe on scale-to-zero platforms like Cloud Run.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from app.config import Settings
from app.core.domain import FUEL_TYPES, RENEWABLE_FUELS, WEATHER_FIELDS
from app.db.session import Database
from app.ingestion.fetchers import RegionDataFetcher
from app.ingestion.parser import parse_current_weather, parse_generation
from app.ingestion.regions import REGION_CODES, REGIONS, Region, get_region
from app.ingestion.synthetic import synthetic_observation
from app.repositories.carbon_repository import FUEL_COLUMNS, CarbonRepository
from app.services.cache_service import CacheService
from app.services.carbon_calculator import CarbonIntensityCalculator
from app.utils.exceptions import ParseError
from app.utils.logging import get_logger
from app.utils.time import floor_to_slot, utcnow

log = get_logger(__name__)


class IngestionPipeline:
    def __init__(
        self,
        fetcher: RegionDataFetcher,
        db: Database,
        cache: CacheService,
        calculator: CarbonIntensityCalculator,
        settings: Settings,
        cea_ingestor: Any = None,
    ) -> None:
        self.cea_ingestor = cea_ingestor
        self.fetcher = fetcher
        self.db = db
        self.cache = cache
        self.calculator = calculator
        self.settings = settings

    async def run(self, region_codes: list[str] | None = None) -> dict[str, Any]:
        regions = [get_region(c) for c in region_codes] if region_codes else list(REGIONS.values())
        slot = floor_to_slot(utcnow())
        if self.cea_ingestor is not None:
            # Real data path: official CEA daily reports (verified, profiled to 30 min).
            # No synthetic "now" rows are written, so real history is never shadowed.
            days = self.cea_ingestor.recent_days(self.settings.cea_lookback_days)
            cea = await self.cea_ingestor.run(days)
            for code in REGION_CODES:
                await self.cache.delete(self.cache.current_key(code))
                await self.cache.invalidate_prefix(self.cache.forecast_prefix(code))
            results = [{"region_code": r.code, "status": "ok" if cea["days_accepted"] else "up_to_date",
                        "source": "cea", "intensity": None, "weather_live": True,
                        "note": f"CEA days ingested: {cea['days_accepted']}"} for r in regions]
            return {"timestamp": slot.isoformat(), "results": results, "cea": cea}
        raw = await self.fetcher.fetch_all(regions)

        results: list[dict[str, Any]] = []
        async with self.db.session() as session:
            repo = CarbonRepository(session)
            for region in regions:
                results.append(await self._process(region, raw.get(region.code, {}), slot, repo))

        for res in results:  # after commit: drop stale cache entries
            if res["status"] in ("ok", "synthetic"):
                await self.cache.delete(self.cache.current_key(res["region_code"]))
                await self.cache.invalidate_prefix(self.cache.forecast_prefix(res["region_code"]))
        log.info("ingestion_completed", slot=slot.isoformat(), results=[(r["region_code"], r["status"]) for r in results])
        return {"timestamp": slot.isoformat(), "results": results}

    async def _process(
        self, region: Region, payload: dict[str, Any], slot: datetime, repo: CarbonRepository
    ) -> dict[str, Any]:
        weather_obs = parse_current_weather(payload.get("weather"))
        weather = weather_obs.as_dict() if weather_obs else {}
        note = None
        try:
            mix = parse_generation(payload.get("generation"), region.code).as_dict()
            source = "grid_india"
        except ParseError as exc:
            if not self.settings.allow_synthetic_fallback:
                log.error("ingestion_failed", region=region.code, error=exc.message)
                return {"region_code": region.code, "status": "failed", "error": exc.message}
            existing = await repo.latest(region.code)
            if existing is not None and existing.timestamp >= slot and existing.source != "synthetic":
                # Never overwrite a real/seeded observation with a synthetic estimate.
                return {
                    "region_code": region.code,
                    "status": "skipped",
                    "source": existing.source,
                    "intensity": existing.intensity,
                    "weather_live": weather_obs is not None,
                    "note": f"Grid-India unavailable ({exc.message}); kept existing observation for this slot",
                }
            obs = synthetic_observation(region.code, slot, weather)
            mix = {f: obs[f] for f in FUEL_TYPES}
            weather = {w: obs[w] for w in WEATHER_FIELDS}
            source = "synthetic"
            note = f"Grid-India unavailable ({exc.message}); stored a synthetic estimate"
            log.warning("ingestion_synthetic_fallback", region=region.code, reason=exc.message)

        intensity = self.calculator.compute(mix)
        total = sum(mix.values())
        row = {
            "region_code": region.code,
            "timestamp": slot,
            "intensity": intensity,
            **{FUEL_COLUMNS[f]: float(mix.get(f, 0.0)) for f in FUEL_TYPES},
            "total_mw": total,
            "renewable_share": sum(mix.get(f, 0.0) for f in RENEWABLE_FUELS) / total if total else None,
            **{w: weather.get(w) for w in WEATHER_FIELDS},
            "source": source,
        }
        await repo.upsert(row)
        return {
            "region_code": region.code,
            "status": "ok" if source == "grid_india" else "synthetic",
            "source": source,
            "intensity": intensity,
            "weather_live": weather_obs is not None,
            "note": note,
        }
