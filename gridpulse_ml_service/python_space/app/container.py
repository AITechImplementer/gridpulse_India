"""Composition root: builds and owns long-lived singletons for the process."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

import httpx

from app.config import Settings
from app.db.session import Database
from app.ingestion.fetchers import GridIndiaFetcher, OpenMeteoFetcher, RegionDataFetcher
from app.ingestion.pipeline import IngestionPipeline
from app.ml.serve import ModelServer
from app.services.cache_service import CacheService
from app.services.carbon_calculator import CarbonIntensityCalculator
from app.services.forecasting.model_registry import ModelRegistry
from app.services.scheduler import GreedyCarbonOptimizer, ScheduleValidator
from app.services.weather_service import WeatherService


@dataclass
class AppContainer:
    settings: Settings
    db: Database
    cache: CacheService
    registry: ModelRegistry
    model_server: ModelServer
    http_client: httpx.AsyncClient
    weather_service: WeatherService
    region_fetcher: RegionDataFetcher
    calculator: CarbonIntensityCalculator
    optimizer: GreedyCarbonOptimizer
    startup: dict[str, Any] = field(default_factory=dict)

    @classmethod
    async def build(cls, settings: Settings) -> AppContainer:
        http_client = httpx.AsyncClient(timeout=settings.http_timeout_seconds, follow_redirects=True)
        cache = await CacheService.create(settings)
        registry = ModelRegistry(settings.model_dir, settings.mlflow_tracking_uri, settings.mlflow_experiment_name)
        # Forecast-path weather: short timeout + single attempt to protect latency (SRS-NF-02).
        forecast_weather = OpenMeteoFetcher(
            settings.open_meteo_base_url, client=http_client, timeout=4.0, max_retries=1
        )
        ingest_weather = OpenMeteoFetcher(
            settings.open_meteo_base_url, client=http_client, timeout=settings.http_timeout_seconds,
            max_retries=settings.http_max_retries,
        )
        grid = (
            GridIndiaFetcher(settings.grid_india_base_url, client=http_client, timeout=settings.http_timeout_seconds,
                             max_retries=settings.http_max_retries)
            if settings.grid_india_enabled
            else None
        )
        return cls(
            settings=settings,
            db=Database(settings),
            cache=cache,
            registry=registry,
            model_server=ModelServer(registry, settings.default_forecaster),
            http_client=http_client,
            weather_service=WeatherService(
                forecast_weather, cache, settings.weather_cache_ttl_seconds, settings.weather_live_enabled
            ),
            region_fetcher=RegionDataFetcher(grid, ingest_weather if settings.weather_live_enabled else None),
            calculator=CarbonIntensityCalculator(),
            optimizer=GreedyCarbonOptimizer(ScheduleValidator()),
        )

    def cea_ingestor(self):  # noqa: ANN201
        from app.ingestion.cea import CEAFetcher
        from app.ingestion.cea_ingest import CEAIngestor
        from app.ingestion.profile import ProfileWeatherFetcher

        s = self.settings
        cea = CEAFetcher(s.cea_npp_base_url, s.cea_re_base_url, client=self.http_client,
                         timeout=max(s.http_timeout_seconds, 30.0), max_retries=s.http_max_retries)
        wx = ProfileWeatherFetcher(s.open_meteo_base_url, s.open_meteo_archive_url, client=self.http_client,
                                   timeout=max(s.http_timeout_seconds, 30.0), max_retries=s.http_max_retries)
        return CEAIngestor(cea, wx, self.db, self.calculator)

    def ingestion_pipeline(self) -> IngestionPipeline:
        return IngestionPipeline(self.region_fetcher, self.db, self.cache, self.calculator, self.settings,
                                 self.cea_ingestor() if self.settings.cea_enabled else None)

    async def close(self) -> None:
        await self.http_client.aclose()
        await self.cache.close()
        await self.db.dispose()
