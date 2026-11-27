"""Schemas for forecast endpoints."""
from __future__ import annotations

from datetime import datetime

from pydantic import AliasChoices, BaseModel, ConfigDict, Field

from app.schemas.common import DataFreshness


class ForecastPoint(BaseModel):
    timestamp: datetime = Field(description="Interval start (UTC)")
    intensity: float = Field(description="Predicted gCO2eq/kWh")
    lower_bound: float
    upper_bound: float
    band: str


class ForecastModelInfo(BaseModel):
    name: str = Field(examples=["xgboost"])
    version: str = Field(examples=["v1"])


class ForecastSummary(BaseModel):
    min_intensity: float
    max_intensity: float
    mean_intensity: float
    greenest_slot: datetime
    dirtiest_slot: datetime


class ForecastResponse(BaseModel):
    region_code: str
    region_name: str
    generated_at: datetime
    horizon_hours: float
    interval_minutes: int = 30
    unit: str = "gCO2eq/kWh"
    confidence_level: float = 0.95
    model: ForecastModelInfo
    weather_source: str = Field(description="open-meteo | open-meteo+climatology | climatology")
    freshness: DataFreshness
    cached: bool
    count: int
    summary: ForecastSummary
    points: list[ForecastPoint]


class ForecastRequest(BaseModel):
    """SWR-08 contract: {regionId, windowHours}. snake_case aliases are accepted too."""

    model_config = ConfigDict(populate_by_name=True, protected_namespaces=())

    region_id: str = Field(validation_alias=AliasChoices("regionId", "regionCode", "region_id", "region_code"), examples=["SR"])
    window_hours: int = Field(
        48, ge=1, le=48, validation_alias=AliasChoices("windowHours", "window_hours", "hours")
    )
    model: str | None = Field(None, description="xgboost (default) or arima")
