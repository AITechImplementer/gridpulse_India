"""Feature engineering shared by training and serving (single source of truth → no skew).

Features per 30-minute interval t:
  * lags of carbon intensity: t-1, t-2, t-6, t-12, t-24, t-48 (30 min … 24 h)
  * calendar (India local time): hour, slot of day, cyclic hour, day of week,
    month, weekend flag, south-west monsoon flag (Jun–Sep)
  * weather at t: temperature, wind speed, shortwave radiation, cloud cover
  * generation ratios: share of each major source at t-48 (same slot yesterday)
  * region one-hot (a single global model serves all five regions)
"""
from __future__ import annotations

import numpy as np
import pandas as pd

from app.core.domain import FUEL_TYPES, WEATHER_FIELDS
from app.ingestion.regions import REGION_CODES

FREQ = "30min"
LOCAL_TZ = "Asia/Kolkata"
LAGS: tuple[int, ...] = (1, 2, 6, 12, 24, 48)
SHARE_LAG = 48
MONSOON_MONTHS = (6, 7, 8, 9)
SHARE_FUELS: tuple[str, ...] = ("coal", "gas", "hydro", "nuclear", "solar", "wind", "imports")

LAG_FEATURES = [f"lag_{lag}" for lag in LAGS]
CALENDAR_FEATURES = [
    "hour",
    "slot_of_day",
    "hour_sin",
    "hour_cos",
    "day_of_week",
    "month",
    "is_weekend",
    "is_monsoon",
]
WEATHER_FEATURES = list(WEATHER_FIELDS)
SHARE_FEATURES = [f"{fuel}_share_lag{SHARE_LAG}" for fuel in SHARE_FUELS]
REGION_FEATURES = [f"region_{code}" for code in REGION_CODES]
FEATURE_COLUMNS: list[str] = LAG_FEATURES + CALENDAR_FEATURES + WEATHER_FEATURES + SHARE_FEATURES + REGION_FEATURES
MIN_HISTORY = max(max(LAGS), SHARE_LAG)
SERIES_COLUMNS: list[str] = ["intensity", *FUEL_TYPES, *WEATHER_FIELDS]


def prepare_series(df: pd.DataFrame) -> pd.DataFrame:
    """Single-region frame → contiguous 30-min UTC index with gaps interpolated.

    Accepts a ``timestamp`` column or a DatetimeIndex. Missing columns are added
    as NaN (XGBoost handles NaN natively; ARIMA only uses ``intensity``).
    """
    frame = df.copy()
    if "timestamp" in frame.columns:
        frame = frame.set_index("timestamp")
    idx = pd.DatetimeIndex(frame.index)
    idx = idx.tz_localize("UTC") if idx.tz is None else idx.tz_convert("UTC")
    frame.index = idx.floor(FREQ)
    frame = frame[~frame.index.duplicated(keep="last")].sort_index()
    for col in SERIES_COLUMNS:
        if col not in frame.columns:
            frame[col] = np.nan
    frame = frame[SERIES_COLUMNS].astype(float)
    if frame.empty:
        return frame
    full = pd.date_range(frame.index.min(), frame.index.max(), freq=FREQ, name="timestamp")
    frame = frame.reindex(full)
    frame = frame.interpolate(method="time", limit_direction="both")
    return frame


def calendar_features(index: pd.DatetimeIndex) -> pd.DataFrame:
    local = index.tz_convert(LOCAL_TZ)
    hour = (local.hour + local.minute / 60.0).to_numpy(dtype=float)
    dow = local.dayofweek.to_numpy()
    month = local.month.to_numpy()
    return pd.DataFrame(
        {
            "hour": hour,
            "slot_of_day": (local.hour * 2 + local.minute // 30).to_numpy(),
            "hour_sin": np.sin(2 * np.pi * hour / 24.0),
            "hour_cos": np.cos(2 * np.pi * hour / 24.0),
            "day_of_week": dow,
            "month": month,
            "is_weekend": (dow >= 5).astype(int),
            "is_monsoon": np.isin(month, MONSOON_MONTHS).astype(int),
        },
        index=index,
    )


def generation_shares(frame: pd.DataFrame) -> pd.DataFrame:
    total = frame[list(FUEL_TYPES)].sum(axis=1).replace(0, np.nan)
    return pd.DataFrame({fuel: frame[fuel] / total for fuel in SHARE_FUELS}, index=frame.index)


def build_features(series: pd.DataFrame, region_code: str) -> pd.DataFrame:
    """Feature matrix for a prepared, contiguous single-region series.

    Returns FEATURE_COLUMNS plus the ``intensity`` target. Rows whose lags are
    not yet available contain NaN in the lag columns.
    """
    out = calendar_features(series.index)
    intensity = series["intensity"]
    for lag in LAGS:
        out[f"lag_{lag}"] = intensity.shift(lag).to_numpy()
    for col in WEATHER_FEATURES:
        out[col] = series[col].to_numpy()
    shares = generation_shares(series).shift(SHARE_LAG)
    for fuel in SHARE_FUELS:
        out[f"{fuel}_share_lag{SHARE_LAG}"] = shares[fuel].to_numpy()
    for code in REGION_CODES:
        out[f"region_{code}"] = int(code == region_code)
    out["intensity"] = intensity.to_numpy()
    return out[[*FEATURE_COLUMNS, "intensity"]]


def split_by_region(data: pd.DataFrame) -> dict[str, pd.DataFrame]:
    """Long multi-region frame → {region_code: prepared series}."""
    if "region_code" not in data.columns:
        raise ValueError("Training data must contain a 'region_code' column")
    return {
        str(code): prepare_series(group.drop(columns=["region_code"]))
        for code, group in data.groupby("region_code")
        if str(code) in REGION_CODES
    }


def build_training_set(data: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series, pd.DataFrame]:
    """(X, y, meta[timestamp, region_code]) with rows lacking lag history dropped."""
    frames = []
    for code, series in split_by_region(data).items():
        feats = build_features(series, code)
        feats["region_code"] = code
        feats["timestamp"] = feats.index
        frames.append(feats)
    if not frames:
        raise ValueError("No usable training data")
    full = pd.concat(frames, ignore_index=True)
    full = full.dropna(subset=[*LAG_FEATURES, "intensity"])
    meta = full[["timestamp", "region_code"]].reset_index(drop=True)
    return full[FEATURE_COLUMNS].reset_index(drop=True), full["intensity"].reset_index(drop=True), meta
