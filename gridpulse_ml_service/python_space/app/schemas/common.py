"""Shared schema pieces."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ErrorBody(BaseModel):
    code: str = Field(examples=["region_not_found"])
    message: str
    details: dict[str, Any] = Field(default_factory=dict)


class ErrorResponse(BaseModel):
    error: ErrorBody


class DataFreshness(BaseModel):
    latest_observation: datetime | None = Field(description="Timestamp (UTC) of the newest observation used")
    staleness_minutes: float | None = Field(description="Minutes between the newest observation and now")
    is_stale: bool = Field(description="True when data is older than the staleness threshold (show a banner)")


ERROR_RESPONSES: dict[int | str, dict[str, Any]] = {
    404: {"model": ErrorResponse, "description": "Unknown region"},
    422: {"model": ErrorResponse, "description": "Invalid request"},
    503: {"model": ErrorResponse, "description": "Model or data temporarily unavailable"},
}
