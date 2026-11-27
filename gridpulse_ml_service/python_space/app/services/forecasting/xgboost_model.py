"""XGBoost forecaster (primary model, target validation RMSE ≤ 15 gCO2eq/kWh).

A single global gradient-boosted model is trained on all regions. Multi-step
forecasts are produced recursively: each predicted interval is fed back as the
lag input for the following intervals. Generation-share features for future
intervals use a same-slot-yesterday persistence assumption.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from xgboost import XGBRegressor

from app.core.domain import FUEL_TYPES, WEATHER_FIELDS
from app.ml.features import (
    FEATURE_COLUMNS,
    LAGS,
    MIN_HISTORY,
    SHARE_LAG,
    build_features,
    build_training_set,
    prepare_series,
)
from app.services.forecasting.base import BaseForecaster, ForecastOutput
from app.utils.exceptions import DataUnavailableError, ModelNotReadyError

DEFAULT_PARAMS: dict[str, Any] = {
    "n_estimators": 600,
    "max_depth": 6,
    "learning_rate": 0.05,
    "subsample": 0.9,
    "colsample_bytree": 0.9,
    "min_child_weight": 3,
    "reg_lambda": 1.0,
    "objective": "reg:squarederror",
    "tree_method": "hist",
    "random_state": 42,
    "n_jobs": 2,
}


class XGBoostForecaster(BaseForecaster):
    name = "xgboost"
    model_file = "model.json"

    def __init__(self, **params: Any) -> None:
        super().__init__()
        self._params = {**DEFAULT_PARAMS, **params}
        self.model: XGBRegressor | None = None
        self.feature_columns: list[str] = list(FEATURE_COLUMNS)
        self.feature_importance: dict[str, float] = {}

    def params(self) -> dict[str, Any]:
        return dict(self._params)

    # ----------------------------------------------------------- training
    def fit(self, data: pd.DataFrame) -> XGBoostForecaster:
        X, y, _ = build_training_set(data)
        self.model = XGBRegressor(**self._params)
        self.model.fit(X, y, verbose=False)
        self.feature_columns = list(X.columns)
        importance = self.model.feature_importances_
        self.feature_importance = {
            col: round(float(v), 5)
            for col, v in sorted(zip(self.feature_columns, importance), key=lambda kv: -kv[1])
        }
        self.fitted = True
        return self

    def backtest_one_step(self, data: pd.DataFrame, cutoff: pd.Timestamp) -> pd.DataFrame:
        self._require_model()
        X, y, meta = build_training_set(data)
        mask = (meta["timestamp"] >= cutoff).to_numpy()
        preds = self.clip(self.model.predict(X[mask]))
        return pd.DataFrame(
            {
                "timestamp": meta.loc[mask, "timestamp"].to_numpy(),
                "region_code": meta.loc[mask, "region_code"].to_numpy(),
                "actual": y[mask].to_numpy(),
                "predicted": preds,
            }
        )

    # ---------------------------------------------------------- inference
    def predict(self, history: pd.DataFrame, future: pd.DataFrame, region_code: str) -> ForecastOutput:
        self._require_model()
        hist = prepare_series(history)
        if len(hist) < MIN_HISTORY + 1:
            raise DataUnavailableError(
                f"Need at least {MIN_HISTORY + 1} half-hourly observations for {region_code}, got {len(hist)}"
            )
        n_hist, horizon = len(hist), len(future)
        fut = pd.DataFrame(index=pd.DatetimeIndex(future.index, name="timestamp"))
        for col in WEATHER_FIELDS:
            fut[col] = future[col].to_numpy(dtype=float) if col in future.columns else np.nan
        for col in ("intensity", *FUEL_TYPES):
            fut[col] = np.nan
        frame = pd.concat([hist, fut[hist.columns]])

        # Persistence for future generation mix: same slot yesterday.
        fuels = np.array(frame[list(FUEL_TYPES)].to_numpy(dtype=float), copy=True)
        for i in range(n_hist, n_hist + horizon):
            fuels[i] = fuels[i - SHARE_LAG]
        frame[list(FUEL_TYPES)] = fuels

        X = np.array(build_features(frame, region_code)[self.feature_columns].to_numpy(dtype=np.float32), copy=True)
        intensity = np.array(frame["intensity"].to_numpy(dtype=float), copy=True)
        lag_cols = [(lag, self.feature_columns.index(f"lag_{lag}")) for lag in LAGS]
        booster = self.model.get_booster()
        for i in range(n_hist, n_hist + horizon):
            for lag, col in lag_cols:
                X[i, col] = intensity[i - lag]
            pred = float(booster.inplace_predict(X[i : i + 1])[0])
            intensity[i] = min(max(pred, 0.0), 1200.0)

        values = intensity[n_hist:]
        lower, upper = self.intervals(values)
        return ForecastOutput(fut.index, values, lower, upper, self.name, self.version)

    # -------------------------------------------------------- persistence
    def _save_artifacts(self, directory: Path) -> dict[str, Any]:
        self._require_model()
        self.model.save_model(str(directory / self.model_file))
        return {"feature_columns": self.feature_columns, "feature_importance": self.feature_importance}

    def _load_artifacts(self, directory: Path, state: dict[str, Any]) -> None:
        self.model = XGBRegressor()
        self.model.load_model(str(directory / self.model_file))
        self.feature_columns = state.get("feature_columns", list(FEATURE_COLUMNS))
        self.feature_importance = state.get("feature_importance", {})

    def _require_model(self) -> None:
        if self.model is None:
            raise ModelNotReadyError("XGBoost model has not been trained or loaded")
