"""Carbon-intensity forecast endpoints (SRS-F-06, SWR-08, SWR-09)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, Path, Query

from app.dependencies import get_forecast_service
from app.schemas.common import ERROR_RESPONSES
from app.schemas.forecast import ForecastRequest, ForecastResponse
from app.services.forecast_service import ForecastService

router = APIRouter(prefix="/forecast", tags=["Forecast"])


@router.get(
    "/{region_code}",
    response_model=ForecastResponse,
    responses=ERROR_RESPONSES,
    summary="48-hour carbon-intensity forecast (96 x 30-min intervals)",
    description="Returns predicted gCO2eq/kWh with 95% confidence bounds. Results are cached for 30 minutes.",
)
async def get_forecast(
    region_code: str = Path(..., description="NR | WR | SR | ER | NER", examples=["SR"]),
    hours: int = Query(48, ge=1, le=48, description="Forecast horizon in hours"),
    model: str | None = Query(None, description="xgboost (default) or arima"),
    service: ForecastService = Depends(get_forecast_service),
) -> dict:
    return await service.get_forecast(region_code, hours=hours, model=model)


@router.post(
    "",
    response_model=ForecastResponse,
    responses=ERROR_RESPONSES,
    summary="Forecast by request body ({regionId, windowHours})",
    description="Body-based variant used by the NestJS backend (SWR-08).",
)
async def post_forecast(
    body: ForecastRequest, service: ForecastService = Depends(get_forecast_service)
) -> dict:
    return await service.get_forecast(body.region_id, hours=body.window_hours, model=body.model)
