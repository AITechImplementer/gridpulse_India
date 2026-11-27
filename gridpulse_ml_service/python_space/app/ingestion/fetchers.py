"""Data fetchers for Grid-India generation data and Open-Meteo weather data.

Built on the original ``data_fetchers.py`` and extended with:
  * classes behind a small interface (dependency-injected, testable, swappable)
  * a shared ``httpx.AsyncClient`` (connection pooling) instead of one per call
  * retries with exponential backoff — no pointless sleep after the final
    attempt, and no retries on non-retryable 4xx responses
  * truly concurrent fetching across all regions (the original looped
    region-by-region)
  * Open-Meteo ``past_days`` support so forecasts can bridge data gaps

The original module-level functions (``fetch_grid_india_generation``,
``fetch_weather``, ``fetch_all_regions``) are preserved for compatibility.

Grid-India (https://grid-india.in) provides real-time generation mix data for
India's power grid. Open-Meteo provides free weather data without API keys.
"""
from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Iterable
from contextlib import asynccontextmanager
from typing import Any

import httpx

from app.ingestion.regions import REGIONS, Region
from app.utils.logging import get_logger

log = get_logger(__name__)

HEADERS = {
    "User-Agent": "GridPulseIndia/1.0 (carbon-aware EV charging research)",
    "Accept": "application/json, text/html, */*",
}
RETRYABLE_STATUS = {408, 425, 429, 500, 502, 503, 504}


class HttpFetcher:
    """Base class: HTTP GET with retry + backoff over an (optionally shared) client."""

    def __init__(
        self,
        client: httpx.AsyncClient | None = None,
        timeout: float = 30.0,
        max_retries: int = 3,
        backoff_base: float = 1.0,
    ) -> None:
        self._client = client
        self.timeout = timeout
        self.max_retries = max(1, max_retries)
        self.backoff_base = backoff_base

    @asynccontextmanager
    async def _session(self) -> AsyncIterator[httpx.AsyncClient]:
        if self._client is not None:
            yield self._client
        else:
            async with httpx.AsyncClient(timeout=self.timeout, follow_redirects=True, headers=HEADERS) as client:
                yield client

    async def _get(self, url: str, params: dict[str, Any] | None = None, label: str = "") -> httpx.Response | None:
        async with self._session() as client:
            for attempt in range(1, self.max_retries + 1):
                try:
                    resp = await client.get(url, params=params, headers=HEADERS, timeout=self.timeout)
                    resp.raise_for_status()
                    return resp
                except httpx.HTTPStatusError as exc:
                    status = exc.response.status_code
                    log.warning("http_fetch_error", source=label, url=url, status=status, attempt=attempt)
                    if status not in RETRYABLE_STATUS:
                        return None
                except httpx.RequestError as exc:
                    log.warning("http_fetch_error", source=label, url=url, error=str(exc), attempt=attempt)
                if attempt < self.max_retries:
                    await asyncio.sleep(self.backoff_base * 2 ** (attempt - 1))
        log.error("http_fetch_failed", source=label, url=url, attempts=self.max_retries)
        return None


class GridIndiaFetcher(HttpFetcher):
    """Generation mix from Grid-India (formerly POSOCO)."""

    def __init__(self, base_url: str = "https://grid-india.in/api/generation", **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self.base_url = base_url.rstrip("/")

    def url_for(self, region: Region) -> str:
        return f"{self.base_url}/{region.code.lower()}"

    async def fetch(self, region: Region) -> dict | list | bytes | None:
        """Parsed JSON when possible, raw bytes otherwise (e.g. HTML), None on failure."""
        resp = await self._get(self.url_for(region), label=f"grid_india:{region.code}")
        if resp is None:
            return None
        log.info("grid_india_fetch_ok", region=region.code, bytes=len(resp.content))
        try:
            return resp.json()
        except ValueError:
            return resp.content


class OpenMeteoFetcher(HttpFetcher):
    """Current + hourly forecast weather from Open-Meteo (free, no API key)."""

    VARIABLES = "temperature_2m,wind_speed_10m,shortwave_radiation,cloud_cover"

    def __init__(self, base_url: str = "https://api.open-meteo.com/v1/forecast", **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self.base_url = base_url

    async def fetch(self, region: Region, forecast_days: int = 2, past_days: int = 0) -> dict | None:
        params: dict[str, Any] = {
            "latitude": region.lat,
            "longitude": region.lon,
            "current": self.VARIABLES,
            "hourly": self.VARIABLES,
            "forecast_days": forecast_days,
            "timezone": region.timezone,
        }
        if past_days:
            params["past_days"] = past_days
        resp = await self._get(self.base_url, params=params, label=f"open_meteo:{region.code}")
        if resp is None:
            return None
        try:
            data = resp.json()
        except ValueError:
            log.warning("weather_non_json", region=region.code)
            return None
        log.info("weather_fetch_ok", region=region.code)
        return data


class RegionDataFetcher:
    """Fetches generation + weather for many regions concurrently."""

    def __init__(
        self,
        grid_fetcher: GridIndiaFetcher | None,
        weather_fetcher: OpenMeteoFetcher | None,
    ) -> None:
        self.grid_fetcher = grid_fetcher
        self.weather_fetcher = weather_fetcher

    async def _none(self) -> None:
        return None

    async def fetch_region(self, region: Region) -> dict[str, Any]:
        gen_task = self.grid_fetcher.fetch(region) if self.grid_fetcher else self._none()
        wx_task = self.weather_fetcher.fetch(region) if self.weather_fetcher else self._none()
        gen, wx = await asyncio.gather(gen_task, wx_task, return_exceptions=True)
        errors = [str(e) for e in (gen, wx) if isinstance(e, Exception)]
        return {
            "generation": None if isinstance(gen, Exception) else gen,
            "weather": None if isinstance(wx, Exception) else wx,
            "error": "; ".join(errors) or None,
        }

    async def fetch_all(self, regions: Iterable[Region] | None = None) -> dict[str, dict[str, Any]]:
        targets = list(regions or REGIONS.values())
        results = await asyncio.gather(*(self.fetch_region(r) for r in targets), return_exceptions=True)
        out: dict[str, dict[str, Any]] = {}
        for region, res in zip(targets, results):
            if isinstance(res, Exception):
                log.error("fetch_all_error", region=region.code, error=str(res))
                out[region.code] = {"generation": None, "weather": None, "error": str(res)}
            else:
                out[region.code] = res
        return out


# --------------------------------------------------------------------------
# Backwards-compatible functional API (matches the original data_fetchers.py)
# --------------------------------------------------------------------------
async def fetch_grid_india_generation(region: Region) -> dict | list | bytes | None:
    return await GridIndiaFetcher().fetch(region)


async def fetch_weather(region: Region) -> dict | None:
    return await OpenMeteoFetcher(timeout=15).fetch(region)


async def fetch_all_regions() -> dict[str, dict]:
    """Fetch generation and weather data for all 5 RLDC regions in parallel."""
    return await RegionDataFetcher(GridIndiaFetcher(), OpenMeteoFetcher(timeout=15)).fetch_all()
