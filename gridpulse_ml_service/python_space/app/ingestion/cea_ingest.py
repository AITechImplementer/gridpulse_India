"""CEA ingestion: fetch official daily reports -> verify -> profile to 30 min -> store (source='cea')."""
from __future__ import annotations

import asyncio
from datetime import date, datetime, timedelta
from typing import Any

from app.ingestion.cea import CEAFetcher, parse_bundle
from app.ingestion.profile import ProfileWeatherFetcher, profile_region_days
from app.ingestion.regions import REGIONS
from app.ingestion.verify import verify_day
from app.repositories.carbon_repository import CarbonRepository
from app.services.carbon_calculator import CarbonIntensityCalculator
from app.utils.exceptions import ParseError
from app.utils.logging import get_logger
from app.utils.time import IST

log = get_logger(__name__)


class CEAIngestor:
    def __init__(self, cea: CEAFetcher, weather: ProfileWeatherFetcher, db: Any,
                 calculator: CarbonIntensityCalculator | None = None, concurrency: int = 4) -> None:
        self.cea, self.weather, self.db = cea, weather, db
        self.calc = calculator or CarbonIntensityCalculator()
        self.sem = asyncio.Semaphore(concurrency)

    @staticmethod
    def recent_days(n: int, end: date | None = None) -> list[date]:
        """The ``n`` IST days ending yesterday (CEA publishes with ~1 day lag)."""
        last = end or (datetime.now(IST).date() - timedelta(days=1))
        return [last - timedelta(days=i) for i in range(n - 1, -1, -1)]

    async def _fetch(self, day: date) -> tuple[date, dict | None, str | None, dict]:
        async with self.sem:
            bundle = await self.cea.fetch_day(day)
        try:
            return day, parse_bundle(bundle), None, bundle.urls
        except ParseError as exc:
            return day, None, exc.message, bundle.urls

    async def run(self, days: list[date], store: bool = True, skip_existing: bool = True) -> dict[str, Any]:
        if skip_existing and store:
            days = [d for d in days if d not in await self.stored_days(days)]
        fetched = await asyncio.gather(*(self._fetch(d) for d in sorted(days)))
        capacity, cap_url = (await self.cea.fetch_capacity(max(days))) if days else (None, None)
        reports, accepted = [], {}
        prev_mix = None
        for day, parsed, error, urls in fetched:
            if parsed is None:
                reports.append({"date": day.isoformat(), "status": "unavailable", "detail": error, "source_urls": urls})
                prev_mix = None
                continue
            rep = verify_day(day, parsed, capacity, prev_mix, self.calc)
            rep["source_urls"] = {**urls, **({"capacity1": cap_url} if cap_url else {})}
            reports.append(rep)
            prev_mix = parsed["mix_mu"]
            if rep["status"] != "fail":
                accepted[day] = parsed["mix_mu"]

        stored = 0
        if store and accepted:
            start, end = min(accepted), max(accepted)
            async with self.db.session() as session:
                repo = CarbonRepository(session)
                for code, region in REGIONS.items():
                    wx = await self.weather.fetch(region, start, end)
                    frame = profile_region_days(code, {d: m[code] for d, m in accepted.items()}, wx, self.calc)
                    for row in CarbonRepository.frame_to_rows(frame, source="cea"):
                        await repo.upsert(row)
                        stored += 1
        summary = {
            "days_requested": len(days),
            "days_accepted": len(accepted),
            "rows_stored": stored,
            "verification": reports,
        }
        log.info("cea_ingest_done", **{k: v for k, v in summary.items() if k != "verification"})
        return summary

    async def stored_days(self, days: list[date]) -> set[date]:
        if not days:
            return set()
        from sqlalchemy import select

        from app.models.carbon import CarbonIntensity

        async with self.db.session() as session:
            rows = (await session.execute(
                select(CarbonIntensity.timestamp).where(CarbonIntensity.source == "cea",
                                                        CarbonIntensity.region_code == "NR")
            )).scalars().all()
        have: dict[date, int] = {}
        for ts in rows:
            d = ts.astimezone(IST).date()
            have[d] = have.get(d, 0) + 1
        return {d for d, n in have.items() if n >= 48}
