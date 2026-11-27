"""Schemas for carbon-intensity endpoints."""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import DataFreshness


class GenerationSource(BaseModel):
    fuel: str = Field(examples=["solar"])
    generation_mw: float
    share_pct: float
    emission_factor: float = Field(description="gCO2eq/kWh life-cycle factor used")
    intensity_contribution: float = Field(description="Contribution to overall intensity, gCO2eq/kWh")


class WeatherSnapshot(BaseModel):
    temperature: float | None = Field(None, description="°C")
    wind_speed: float | None = Field(None, description="km/h at 10 m")
    radiation: float | None = Field(None, description="Shortwave radiation, W/m²")
    cloud_cover: float | None = Field(None, description="%")


class CurrentCarbonResponse(BaseModel):
    region_code: str = Field(examples=["SR"])
    region_name: str
    timestamp: datetime
    intensity: float = Field(description="gCO2eq/kWh")
    unit: str = "gCO2eq/kWh"
    band: str = Field(description="very_low | low | moderate | high | very_high")
    renewable_share_pct: float
    low_carbon_share_pct: float
    total_generation_mw: float
    generation_mix: list[GenerationSource]
    weather: WeatherSnapshot
    source: str = Field(description="grid_india | synthetic | mock")
    freshness: DataFreshness
    cached: bool = False


class HistoryPoint(BaseModel):
    timestamp: datetime
    intensity: float
    renewable_share_pct: float | None = None
    source: str


class HistoryStats(BaseModel):
    min: float | None = None
    max: float | None = None
    mean: float | None = None
    count: int = 0


class CarbonHistoryResponse(BaseModel):
    region_code: str
    start: datetime
    end: datetime
    interval_minutes: int = 30
    unit: str = "gCO2eq/kWh"
    stats: HistoryStats
    points: list[HistoryPoint]


class RegionSummary(BaseModel):
    code: str = Field(examples=["NR"])
    name: str
    city: str
    latitude: float
    longitude: float
    timezone: str
    states: list[str]
    current_intensity: float | None = None
    band: str | None = None
    last_updated: datetime | None = None


class RegionsResponse(BaseModel):
    count: int
    regions: list[RegionSummary]
