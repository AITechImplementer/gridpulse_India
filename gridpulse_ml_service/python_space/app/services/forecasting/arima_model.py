"""ARIMA baseline forecaster.

Carbon intensity has a strong daily cycle (period 48 at 30-min resolution);
a full seasonal SARIMA(·)(·)₄₈ is slow to fit, so we use the classic
decomposition approach instead:

    intensity_t = profile_region[slot_of_day(t)] + r_t,     r_t ~ ARIMA(p, d, q)

The per-region daily profile is learned in :meth:`fit`; the ARIMA on the
residual is (re)fitted on the most recent window at prediction time, which
takes well under a second.
"""
from __future__ import annotations

import warnings
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA

from app.ml.features import LOCAL_TZ, prepare_series, split_by_region
from app.services.forecasting.base import CONFIDENCE_Z, BaseForecaster, ForecastOutput
from app.utils.exceptions import DataUnavailableError, ModelNotReadyError


def _slots(index: pd.DatetimeIndex) -> np.ndarray:
    local = index.tz_convert(LOCAL_TZ)
    return (local.hour * 2 + local.minute // 30).to_numpy()


class ArimaForecaster(BaseForecaster):
    name = "arima"

    def __init__(self, order: tuple[int, int, int] | list[int] = (2, 0, 1), window_days: int = 7) -> None:
        super().__init__()
        self.order = tuple(int(x) for x in order)
        self.window_days = int(window_days)
        self.profiles: dict[str, list[float]] = {}

    def params(self) -> dict[str, Any]:
        return {"order": list(self.order), "window_days": self.window_days}

    # ----------------------------------------------------------- training
    def fit(self, data: pd.DataFrame) -> ArimaForecaster:
        self.profiles = {}
        for code, series in split_by_region(data).items():
            self.profiles[code] = self._profile(series)
        if not self.profiles:
            raise DataUnavailableError("No data to fit ARIMA profiles")
        self.fitted = True
        return self

    @staticmethod
    def _profile(series: pd.DataFrame) -> list[float]:
        recent = series["intensity"].iloc[-14 * 48 :]
        means = recent.groupby(_slots(recent.index)).mean()
        return [float(means.get(s, recent.mean())) for s in range(48)]

    def _residuals(self, series: pd.DataFrame, region_code: str) -> np.ndarray:
        profile = np.asarray(self._profile_for(region_code, series))
        return series["intensity"].to_numpy(dtype=float) - profile[_slots(series.index)]

    def _profile_for(self, region_code: str, series: pd.DataFrame | None = None) -> list[float]:
        if region_code in self.profiles:
            return self.profiles[region_code]
        if series is not None and len(series) >= 48:
            return self._profile(series)
        raise ModelNotReadyError(f"ARIMA has no daily profile for region {region_code}")

    def _fit_arima(self, resid: np.ndarray):  # noqa: ANN202
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return ARIMA(resid, order=self.order, trend="c" if self.order[1] == 0 else "n").fit()

    def backtest_one_step(self, data: pd.DataFrame, cutoff: pd.Timestamp) -> pd.DataFrame:
        if not self.profiles:
            raise ModelNotReadyError("ARIMA has not been fitted")
        rows = []
        for code, series in split_by_region(data).items():
            resid = self._residuals(series, code)
            mask = (series.index >= cutoff)
            train_resid = resid[~mask][-self.window_days * 48 :]
            val_resid = resid[mask]
            if len(train_resid) < 96 or len(val_resid) == 0:
                continue
            res = self._fit_arima(train_resid)
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                appended = res.append(val_resid, refit=False)
            fitted = np.asarray(appended.fittedvalues)[-len(val_resid):]
            profile = np.asarray(self._profile_for(code))[_slots(series.index[mask])]
            rows.append(
                pd.DataFrame(
                    {
                        "timestamp": series.index[mask],
                        "region_code": code,
                        "actual": series["intensity"].to_numpy()[mask],
                        "predicted": self.clip(profile + fitted),
                    }
                )
            )
        if not rows:
            raise DataUnavailableError("Not enough data to backtest ARIMA")
        return pd.concat(rows, ignore_index=True)

    # ---------------------------------------------------------- inference
    def predict(self, history: pd.DataFrame, future: pd.DataFrame, region_code: str) -> ForecastOutput:
        if not self.fitted:
            raise ModelNotReadyError("ARIMA has not been fitted")
        series = prepare_series(history).iloc[-self.window_days * 48 :]
        if len(series) < 96:
            raise DataUnavailableError(f"ARIMA needs at least 2 days of history for {region_code}")
        resid = self._residuals(series, region_code)
        res = self._fit_arima(resid)
        horizon = len(future)
        fc = res.get_forecast(steps=horizon)
        index = pd.DatetimeIndex(future.index, name="timestamp")
        profile = np.asarray(self._profile_for(region_code, series))[_slots(index)]
        mean = self.clip(profile + np.asarray(fc.predicted_mean))
        se = np.asarray(fc.se_mean)
        lower = np.clip(mean - CONFIDENCE_Z * se, 0, None)
        upper = mean + CONFIDENCE_Z * se
        return ForecastOutput(index, mean, lower, upper, self.name, self.version)

    # -------------------------------------------------------- persistence
    def _save_artifacts(self, directory: Path) -> dict[str, Any]:
        return {"profiles": self.profiles}

    def _load_artifacts(self, directory: Path, state: dict[str, Any]) -> None:
        self.profiles = {k: [float(x) for x in v] for k, v in state.get("profiles", {}).items()}
