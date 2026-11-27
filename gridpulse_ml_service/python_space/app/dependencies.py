"""FastAPI dependency providers (dependency injection for DB sessions, cache, services)."""
from __future__ import annotations

import hmac
from collections.abc import AsyncIterator

from fastapi import Depends, Request, Security
from fastapi.security import APIKeyHeader
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings
from app.container import AppContainer
from app.ml.serve import ModelServer
from app.services.cache_service import CacheService
from app.services.carbon_service import CarbonService
from app.services.forecast_service import ForecastService
from app.services.schedule_service import ScheduleService
from app.utils.exceptions import AuthenticationError, ServiceNotConfiguredError

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False, description="Admin API key")


def get_container(request: Request) -> AppContainer:
    return request.app.state.container


def get_settings_dep(container: AppContainer = Depends(get_container)) -> Settings:
    return container.settings


async def get_db_session(container: AppContainer = Depends(get_container)) -> AsyncIterator[AsyncSession]:
    async with container.db.session() as session:
        yield session


def get_cache(container: AppContainer = Depends(get_container)) -> CacheService:
    return container.cache


def get_model_server(container: AppContainer = Depends(get_container)) -> ModelServer:
    return container.model_server


def get_forecast_service(
    session: AsyncSession = Depends(get_db_session),
    container: AppContainer = Depends(get_container),
) -> ForecastService:
    return ForecastService(
        session, container.cache, container.model_server, container.weather_service, container.settings
    )


def get_carbon_service(
    session: AsyncSession = Depends(get_db_session),
    container: AppContainer = Depends(get_container),
) -> CarbonService:
    return CarbonService(session, container.cache, container.calculator, container.settings)


def get_schedule_service(
    forecast_service: ForecastService = Depends(get_forecast_service),
    container: AppContainer = Depends(get_container),
) -> ScheduleService:
    return ScheduleService(forecast_service, container.optimizer)


async def require_api_key(
    api_key: str | None = Security(api_key_header),
    container: AppContainer = Depends(get_container),
) -> None:
    expected = container.settings.api_key.get_secret_value() if container.settings.api_key else ""
    if not expected:
        raise ServiceNotConfiguredError("Admin API is disabled: set the API_KEY environment variable")
    if not api_key or not hmac.compare_digest(api_key.encode(), expected.encode()):
        raise AuthenticationError("Missing or invalid X-API-Key header")
