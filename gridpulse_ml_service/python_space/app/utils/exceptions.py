"""Domain exceptions. Each maps to an HTTP status and a stable machine-readable code."""
from __future__ import annotations

from typing import Any


class GridPulseError(Exception):
    """Base class for all expected service errors."""

    status_code: int = 500
    error_code: str = "internal_error"

    def __init__(self, message: str, *, details: dict[str, Any] | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.details = details or {}

    def to_dict(self) -> dict[str, Any]:
        return {"error": {"code": self.error_code, "message": self.message, "details": self.details}}


class RegionNotFoundError(GridPulseError):
    status_code = 404
    error_code = "region_not_found"


class ModelNotReadyError(GridPulseError):
    status_code = 503
    error_code = "model_not_ready"


class DataUnavailableError(GridPulseError):
    status_code = 503
    error_code = "data_unavailable"


class InvalidRequestError(GridPulseError):
    status_code = 422
    error_code = "invalid_request"


class AuthenticationError(GridPulseError):
    status_code = 401
    error_code = "unauthorized"


class ServiceNotConfiguredError(GridPulseError):
    status_code = 503
    error_code = "not_configured"


class ParseError(GridPulseError):
    status_code = 422
    error_code = "parse_error"


class TrainingError(GridPulseError):
    status_code = 422
    error_code = "training_failed"
