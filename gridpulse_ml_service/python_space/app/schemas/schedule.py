"""Schemas for the charging-schedule optimiser."""
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.utils.time import local_to_utc


class CustomForecastPoint(BaseModel):
    timestamp: datetime = Field(description="Interval start; naive values are interpreted as IST")
    intensity: float = Field(ge=0, le=2000)

    @field_validator("timestamp")
    @classmethod
    def _utc(cls, v: datetime) -> datetime:
        return local_to_utc(v)


class ScheduleRequest(BaseModel):
    model_config = ConfigDict(
        protected_namespaces=(),
        json_schema_extra={
            "example": {
                "region_code": "SR",
                "current_soc": 20,
                "target_soc": 80,
                "battery_capacity_kwh": 40,
                "max_charge_rate_kw": 7.2,
                "deadline": "2026-10-31T08:00:00+05:30",
            }
        },
    )

    region_code: str = Field(examples=["SR"], description="NR | WR | SR | ER | NER")
    current_soc: float = Field(ge=0, le=100, description="Current state of charge, %")
    target_soc: float = Field(ge=0, le=100, description="Target state of charge, %")
    battery_capacity_kwh: float = Field(gt=0, le=500)
    max_charge_rate_kw: float = Field(gt=0, le=500)
    deadline: datetime = Field(description="Charging must finish by this time. Naive values are interpreted as IST.")
    start_time: datetime | None = Field(None, description="Earliest start (default: now). Naive = IST.")
    charging_efficiency: float = Field(1.0, gt=0, le=1, description="Grid-to-battery efficiency (1.0 = ideal)")
    model: str | None = Field(None, description="Forecast model: xgboost (default) or arima")
    forecast: list[CustomForecastPoint] | None = Field(
        None,
        description="Optional externally supplied 30-min forecast (testing / what-if). "
        "When omitted the service's own forecast is used.",
    )

    @field_validator("region_code")
    @classmethod
    def _upper(cls, v: str) -> str:
        return v.strip().upper()

    @field_validator("deadline", "start_time")
    @classmethod
    def _to_utc(cls, v: datetime | None) -> datetime | None:
        return local_to_utc(v) if v is not None else None

    @model_validator(mode="after")
    def _check_soc(self) -> ScheduleRequest:
        if self.target_soc < self.current_soc:
            raise ValueError("target_soc must be greater than or equal to current_soc")
        return self


class ScheduledSlotOut(BaseModel):
    start: datetime
    end: datetime
    energy_kwh: float
    carbon_intensity: float
    emissions_kg: float


class ChargingWindowOut(BaseModel):
    start: datetime
    end: datetime
    slot_count: int
    energy_kwh: float
    avg_carbon_intensity: float
    emissions_kg: float


class ScheduleResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    feasible: bool
    reason: str | None = Field(None, description="Why the schedule is infeasible (or informational note)")
    region_code: str
    energy_required_kwh: float
    grid_energy_kwh: float
    slots_needed: int
    available_slots: int
    slots: list[ScheduledSlotOut]
    windows: list[ChargingWindowOut] = Field(description="Consecutive slots merged into plug-in sessions")
    total_emissions_kg: float
    immediate_emissions_kg: float = Field(description="Emissions if charging started immediately")
    carbon_saved_kg: float
    carbon_saved_pct: float
    weighted_avg_intensity: float | None
    immediate_avg_intensity: float | None
    charging_complete_at: datetime | None
    max_achievable_soc: float | None
    forecast_source: str = Field(description="model name/version, or 'custom'")
    forecast_generated_at: datetime | None = None
    computed_at: datetime
