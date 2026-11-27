"""NestJS BFF compatibility adapter.

The NestJS backend calls ``POST {ML_SERVICE_URL}/predict`` (expecting camelCase
``forecastPoints``) and ``POST {ML_SERVICE_URL}/retrain``. These thin adapters map
those contracts onto the canonical ``/api/v1`` endpoints without duplicating logic
(Adapter pattern; Open/Closed - the core services are untouched).
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.api import admin as admin_api
from app.container import AppContainer
from app.dependencies import get_container, get_forecast_service, require_api_key
from app.schemas.admin import RetrainRequest, RetrainResponse
from app.schemas.common import ERROR_RESPONSES
from app.schemas.forecast import ForecastRequest
from app.services.forecast_service import ForecastService

router = APIRouter(tags=["NestJS compatibility"])


class CompatForecastPoint(BaseModel):
    timestamp: str
    intensityGco2Kwh: float
    lowerBound: float
    upperBound: float


class CompatForecastResponse(BaseModel):
    regionCode: str
    generatedAt: str
    modelName: str
    modelVersion: str
    isMockData: bool = Field(False, description="Always false: values come from a trained model")
    forecastPoints: list[CompatForecastPoint]


@router.post(
    "/predict",
    response_model=CompatForecastResponse,
    responses=ERROR_RESPONSES,
    summary="Forecast in the NestJS contract ({regionCode|regionId, windowHours} -> forecastPoints)",
)
async def predict(
    body: ForecastRequest, service: ForecastService = Depends(get_forecast_service)
) -> dict:
    result = await service.get_forecast(body.region_id, hours=body.window_hours, model=body.model)
    model = result["model"]
    return {
        "regionCode": result["region_code"],
        "generatedAt": _iso(result["generated_at"]),
        "modelName": _get(model, "name"),
        "modelVersion": _get(model, "version"),
        "isMockData": False,
        "forecastPoints": [
            {
                "timestamp": _iso(_get(p, "timestamp")),
                "intensityGco2Kwh": _get(p, "intensity"),
                "lowerBound": _get(p, "lower_bound"),
                "upperBound": _get(p, "upper_bound"),
            }
            for p in result["points"]
        ],
    }


@router.post(
    "/retrain",
    response_model=RetrainResponse,
    dependencies=[Depends(require_api_key)],
    summary="Retrain models (NestJS contract). Requires X-API-Key.",
)
async def retrain(container: AppContainer = Depends(get_container)) -> dict:
    return await admin_api.retrain(body=RetrainRequest(), container=container)


def _get(obj: object, key: str):
    return obj[key] if isinstance(obj, dict) else getattr(obj, key)


def _iso(value: object) -> str:
    return value.isoformat() if hasattr(value, "isoformat") else str(value)
