"""Model evaluation on a chronological held-out validation set (SWR-02: last 10 %)."""
from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd

from app.ml.features import split_by_region
from app.services.forecasting.base import BaseForecaster


def rmse(actual: np.ndarray, predicted: np.ndarray) -> float:
    a, p = np.asarray(actual, float), np.asarray(predicted, float)
    return float(np.sqrt(np.mean((a - p) ** 2)))


def mae(actual: np.ndarray, predicted: np.ndarray) -> float:
    return float(np.mean(np.abs(np.asarray(actual, float) - np.asarray(predicted, float))))


def mape(actual: np.ndarray, predicted: np.ndarray) -> float:
    a, p = np.asarray(actual, float), np.asarray(predicted, float)
    mask = a != 0
    return float(np.mean(np.abs((a[mask] - p[mask]) / a[mask])) * 100)


def chronological_cutoff(data: pd.DataFrame, validation_fraction: float = 0.1) -> pd.Timestamp:
    """Timestamp splitting the unique time axis into (1-f) train / f validation."""
    times = np.sort(pd.to_datetime(data["timestamp"], utc=True).unique())
    if len(times) < 20:
        raise ValueError("Not enough data points for a train/validation split")
    idx = int(len(times) * (1 - validation_fraction))
    return pd.Timestamp(times[idx])


def evaluate_one_step(forecaster: BaseForecaster, data: pd.DataFrame, cutoff: pd.Timestamp) -> dict[str, Any]:
    """One-step-ahead (30-min) metrics overall and per region — the SWR-02 metric."""
    bt = forecaster.backtest_one_step(data, cutoff)
    per_region = {
        code: round(rmse(g["actual"], g["predicted"]), 3) for code, g in bt.groupby("region_code")
    }
    return {
        "rmse": round(rmse(bt["actual"], bt["predicted"]), 3),
        "mae": round(mae(bt["actual"], bt["predicted"]), 3),
        "mape_pct": round(mape(bt["actual"], bt["predicted"]), 3),
        "rmse_by_region": per_region,
        "validation_rows": int(len(bt)),
    }


def evaluate_multi_step(
    forecaster: BaseForecaster, data: pd.DataFrame, cutoff: pd.Timestamp, horizon: int = 96
) -> dict[str, Any]:
    """Recursive 48 h forecast from the cutoff vs. actuals (informational, harder than one-step)."""
    errors: list[np.ndarray] = []
    per_region: dict[str, float] = {}
    for code, series in split_by_region(data).items():
        hist = series[series.index < cutoff]
        fut = series[series.index >= cutoff].iloc[:horizon]
        if len(fut) == 0 or len(hist) < 100:
            continue
        out = forecaster.predict(hist, fut, code)
        err = out.values - fut["intensity"].to_numpy()
        errors.append(err)
        per_region[code] = round(float(np.sqrt(np.mean(err**2))), 3)
    if not errors:
        return {}
    all_err = np.concatenate(errors)
    return {
        "rmse": round(float(np.sqrt(np.mean(all_err**2))), 3),
        "rmse_by_region": per_region,
        "horizon_steps": horizon,
    }
