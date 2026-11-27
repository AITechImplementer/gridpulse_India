"""Weather covariates for forecasting: Open-Meteo (cached) with climatology fallback."""
from __future__ import annotations

import pandas as pd

from app.core.domain import WEATHER_FIELDS
from app.ingestion.fetchers import OpenMeteoFetcher
from app.ingestion.parser import weather_payload_to_frame
from app.ingestion.regions import get_region
from app.ingestion.synthetic import climatological_weather
from app.services.cache_service import CacheService
from app.utils.logging import get_logger

log = get_logger(__name__)


class WeatherService:
    def __init__(
        self,
        fetcher: OpenMeteoFetcher | None,
        cache: CacheService,
        ttl_seconds: int = 1800,
        live_enabled: bool = True,
    ) -> None:
        self.fetcher = fetcher
        self.cache = cache
        self.ttl = ttl_seconds
        self.live_enabled = live_enabled and fetcher is not None

    async def _payload(self, region_code: str) -> dict | None:
        key = self.cache.weather_key(region_code)
        cached = await self.cache.get_json(key)
        if cached:
            return cached
        if not self.live_enabled:
            return None
        try:
            payload = await self.fetcher.fetch(get_region(region_code), forecast_days=3, past_days=2)
        except Exception as exc:  # noqa: BLE001
            log.warning("weather_fetch_exception", region=region_code, error=str(exc))
            payload = None
        if payload:
            slim = {"timezone": payload.get("timezone"), "hourly": payload.get("hourly")}
            await self.cache.set_json(key, slim, self.ttl)
            return slim
        return None

    async def get_frame(self, region_code: str, index: pd.DatetimeIndex) -> tuple[pd.DataFrame, str]:
        """Weather for every timestamp in ``index``; returns (frame, source)."""
        climate = climatological_weather(region_code, index)
        payload = await self._payload(region_code)
        live = weather_payload_to_frame(payload)
        if live.empty:
            return climate, "climatology"
        combined = live.reindex(live.index.union(index)).interpolate(method="time", limit_area="inside")
        frame = combined.reindex(index)
        coverage = float(frame[list(WEATHER_FIELDS)].notna().all(axis=1).mean())
        frame = frame.fillna(climate)
        source = "open-meteo" if coverage >= 0.999 else ("open-meteo+climatology" if coverage > 0 else "climatology")
        return frame[list(WEATHER_FIELDS)], source
