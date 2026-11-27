"""Strategy interface for carbon-intensity forecasters.

The forecasting service, trainer and model registry depend only on this
abstraction (Dependency Inversion), so XGBoost, ARIMA or any future model
(LSTM, LightGBM, ...) are interchangeable (Liskov / Open-Closed).

Data contract
-------------
* ``data`` / ``history``: frames with a UTC ``timestamp`` (column or index),
  ``intensity`` (gCO2eq/kWh), fuel MW columns and weather columns.
* ``future``: DatetimeIndex of the 30-min intervals to forecast, with weather
  columns (forecast weather) — the horizon is ``len(future)``.
"""
from __future__ import annotations

import json
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, ClassVar

import numpy as np
import pandas as pd

DEFAULT_RESIDUAL_STD = 20.0
CONFIDENCE_Z = 1.96  # 95 % interval
MIN_INTENSITY, MAX_INTENSITY = 0.0, 1200.0


@dataclass
class ForecastOutput:
    timestamps: pd.DatetimeIndex
    values: np.ndarray
    lower: np.ndarray
    upper: np.ndarray
    model_name: str = ""
    model_version: str = ""
    extra: dict[str, Any] = field(default_factory=dict)

    def tail(self, n: int) -> ForecastOutput:
        return ForecastOutput(
            self.timestamps[-n:], self.values[-n:], self.lower[-n:], self.upper[-n:],
            self.model_name, self.model_version, self.extra,
        )


class BaseForecaster(ABC):
    """Abstract forecasting strategy."""

    name: ClassVar[str] = "base"
    metadata_file: ClassVar[str] = "forecaster.json"

    def __init__(self) -> None:
        self.version: str = "unversioned"
        self.residual_std: float | None = None
        self.fitted: bool = False

    # ------------------------------------------------------------ contract
    @abstractmethod
    def fit(self, data: pd.DataFrame) -> BaseForecaster:
        """Train on a long multi-region frame (must include ``region_code``)."""

    @abstractmethod
    def predict(self, history: pd.DataFrame, future: pd.DataFrame, region_code: str) -> ForecastOutput:
        """Forecast every interval in ``future.index`` for one region."""

    @abstractmethod
    def backtest_one_step(self, data: pd.DataFrame, cutoff: pd.Timestamp) -> pd.DataFrame:
        """One-step-ahead predictions for rows with timestamp >= cutoff.

        Returns columns: timestamp, region_code, actual, predicted.
        """

    @abstractmethod
    def _save_artifacts(self, directory: Path) -> dict[str, Any]:
        """Persist model-specific artefacts; return JSON-serialisable state."""

    @abstractmethod
    def _load_artifacts(self, directory: Path, state: dict[str, Any]) -> None:
        """Restore model-specific artefacts."""

    def params(self) -> dict[str, Any]:
        return {}

    # ------------------------------------------------------ persistence
    def save(self, directory: Path) -> None:
        directory.mkdir(parents=True, exist_ok=True)
        state = self._save_artifacts(directory)
        payload = {"name": self.name, "residual_std": self.residual_std, "params": self.params(), "state": state}
        (directory / self.metadata_file).write_text(json.dumps(payload, indent=2, default=float))

    @classmethod
    def load(cls, directory: Path) -> BaseForecaster:
        payload = json.loads((directory / cls.metadata_file).read_text())
        obj = cls(**payload.get("params", {}))
        obj.residual_std = payload.get("residual_std")
        obj._load_artifacts(directory, payload.get("state", {}))
        obj.fitted = True
        return obj

    # ---------------------------------------------------------- helpers
    def intervals(self, values: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        """95 % bands whose width grows with horizon: σ_h = σ·sqrt(1 + h/24)."""
        sigma = self.residual_std or DEFAULT_RESIDUAL_STD
        steps = np.arange(1, len(values) + 1)
        width = CONFIDENCE_Z * sigma * np.sqrt(1.0 + steps / 24.0)
        return np.clip(values - width, MIN_INTENSITY, None), values + width

    @staticmethod
    def clip(values: np.ndarray) -> np.ndarray:
        return np.clip(values, MIN_INTENSITY, MAX_INTENSITY)
