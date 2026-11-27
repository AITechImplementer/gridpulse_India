"""Schemas for admin / health endpoints."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class RetrainRequest(BaseModel):
    models: list[Literal["xgboost", "arima"]] = Field(default_factory=lambda: ["xgboost", "arima"])
    force_promote: bool = Field(False, description="Promote even if the RMSE checks fail")
    training_window_days: int = Field(180, ge=7, le=3650, description="Use at most this many days of history")


class RetrainResponse(BaseModel):
    report: dict[str, Any]
    loaded_models: dict[str, str]
    cache_entries_invalidated: int


class ModelInfoResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    default_model: str
    ready: bool
    target_rmse: float
    models: dict[str, Any]


class PromoteResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    model_name: str
    promoted_version: str
    loaded_models: dict[str, str]


class IngestRequest(BaseModel):
    regions: list[str] | None = Field(None, description="Region codes to ingest (default: all five)")


class IngestResponse(BaseModel):
    timestamp: str
    results: list[dict[str, Any]]
    cea: dict[str, Any] | None = Field(None, description="CEA real-data ingestion summary incl. verification")


class BackfillRequest(BaseModel):
    days: int = Field(30, ge=1, le=365, description="Number of IST days ending yesterday")
    end_date: str | None = Field(None, description="Last day to load (YYYY-MM-DD); default yesterday (IST)")
    store: bool = Field(True, description="False = verify only, write nothing")
    retrain: bool = Field(False, description="Retrain models on real data afterwards")


class ComponentHealth(BaseModel):
    ok: bool
    detail: Any = None


class ReadinessResponse(BaseModel):
    status: Literal["ready", "degraded", "not_ready"]
    checks: dict[str, dict[str, Any]]
