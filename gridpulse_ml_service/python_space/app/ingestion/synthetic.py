"""Realistic synthetic grid + weather data for the five RLDC regions.

Used for (1) seeding a fresh database so the service works out-of-the-box,
(2) ``scripts/generate_mock_data.py`` and (3) a clearly-flagged fallback when
the live Grid-India feed is unreachable.

The generator is physically motivated rather than a curve fit: weather drives
solar/wind output, demand follows an Indian load shape with an evening peak,
and coal is dispatched to cover the residual. Carbon intensity is then derived
from the resulting mix with :class:`CarbonIntensityCalculator`, so intensity and
generation mix are always mutually consistent.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta

import numpy as np
import pandas as pd

from app.core.domain import FUEL_TYPES, WEATHER_FIELDS
from app.ingestion.regions import REGION_CODES
from app.services.carbon_calculator import DEFAULT_EMISSION_FACTORS
from app.utils.time import floor_to_slot, utcnow

LOCAL_TZ = "Asia/Kolkata"
PEAK_RADIATION = 950.0  # W/m² clear-sky noon


@dataclass(frozen=True)
class RegionProfile:
    base_demand_mw: float
    solar: float  # solar output at clear-sky noon, as a fraction of base demand
    wind: float  # wind output at rated speed, fraction of base demand
    hydro: float
    nuclear: float
    gas: float  # evening peaker
    biomass: float
    imports: float
    min_coal: float  # must-run coal fraction of demand
    mean_wind_kmh: float
    base_temp: float
    temp_amp: float
    cloud_mean: float
    monsoon_cloud_boost: float


PROFILES: dict[str, RegionProfile] = {
    "NR": RegionProfile(78000, 0.42, 0.04, 0.17, 0.025, 0.03, 0.01, 0.03, 0.25, 9, 26, 7, 22, 30),
    "WR": RegionProfile(72000, 0.45, 0.25, 0.05, 0.03, 0.04, 0.01, 0.00, 0.25, 14, 28, 5, 25, 40),
    "SR": RegionProfile(66000, 0.65, 0.40, 0.10, 0.05, 0.02, 0.02, 0.02, 0.15, 18, 29, 4, 30, 30),
    "ER": RegionProfile(32000, 0.62, 0.00, 0.13, 0.02, 0.01, 0.005, 0.00, 0.30, 8, 28, 5, 30, 40),
    "NER": RegionProfile(3600, 0.50, 0.00, 0.17, 0.00, 0.06, 0.005, 0.25, 0.20, 7, 25, 5, 40, 35),
}


def _gauss(x: np.ndarray, mu: float, sigma: float) -> np.ndarray:
    return np.exp(-0.5 * ((x - mu) / sigma) ** 2)


def _ar1(n: int, rho: float, sigma: float, rng: np.random.Generator) -> np.ndarray:
    out = np.empty(n)
    state = rng.normal(0, sigma / np.sqrt(max(1e-9, 1 - rho**2)))
    shocks = rng.normal(0, sigma, n)
    for i in range(n):
        state = rho * state + shocks[i]
        out[i] = state
    return out


def _local_hours(index: pd.DatetimeIndex) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    local = index.tz_convert(LOCAL_TZ)
    hour = (local.hour + local.minute / 60.0).to_numpy(dtype=float)
    return hour, local.month.to_numpy(), local.dayofweek.to_numpy()


def _clear_sky(hour: np.ndarray) -> np.ndarray:
    return np.clip(np.sin(np.pi * (hour - 6.0) / 12.5), 0, None) ** 1.2


def _monsoon_factor(region_code: str, month: np.ndarray) -> np.ndarray:
    sw = np.isin(month, [6, 7, 8, 9]).astype(float)
    shoulder = np.isin(month, [5, 10]).astype(float) * 0.4
    if region_code == "SR":  # north-east monsoon over Tamil Nadu, Oct–Dec
        shoulder = shoulder + np.isin(month, [10, 11, 12]).astype(float) * 0.5
    return np.clip(sw + shoulder, 0, 1)


def climatological_weather(region_code: str, index: pd.DatetimeIndex) -> pd.DataFrame:
    """Deterministic expected weather (no noise) — fallback when live weather is unavailable."""
    p = PROFILES[region_code]
    hour, month, _ = _local_hours(index)
    cloud = np.clip(p.cloud_mean + p.monsoon_cloud_boost * _monsoon_factor(region_code, month), 0, 100)
    radiation = PEAK_RADIATION * _clear_sky(hour) * (1 - 0.75 * (cloud / 100) ** 1.5)
    seasonal = -4.0 * np.cos(2 * np.pi * (month - 5) / 12.0)
    temperature = p.base_temp + seasonal + p.temp_amp * np.sin(np.pi * (hour - 9) / 12.0) - 0.03 * cloud
    wind = p.mean_wind_kmh * (1 + 0.25 * np.sin(np.pi * (hour - 10) / 12.0))
    return pd.DataFrame(
        {"temperature": temperature, "wind_speed": wind, "radiation": radiation, "cloud_cover": cloud},
        index=index,
    )


def synthetic_weather(region_code: str, index: pd.DatetimeIndex, rng: np.random.Generator) -> pd.DataFrame:
    """Climatology plus autocorrelated weather noise."""
    n = len(index)
    clim = climatological_weather(region_code, index)
    hour, _, _ = _local_hours(index)
    cloud = np.clip(clim["cloud_cover"].to_numpy() + _ar1(n, 0.985, 3.5, rng), 0, 100)
    radiation = PEAK_RADIATION * _clear_sky(hour) * (1 - 0.75 * (cloud / 100) ** 1.5)
    temperature = clim["temperature"].to_numpy() - 0.03 * (cloud - clim["cloud_cover"].to_numpy()) + _ar1(
        n, 0.97, 0.35, rng
    )
    wind = np.clip(clim["wind_speed"].to_numpy() * (1 + _ar1(n, 0.98, 0.04, rng)), 0, None)
    return pd.DataFrame(
        {
            "temperature": temperature.round(2),
            "wind_speed": wind.round(2),
            "radiation": radiation.round(1),
            "cloud_cover": cloud.round(1),
        },
        index=index,
    )


def synthetic_generation(
    region_code: str,
    index: pd.DatetimeIndex,
    weather: pd.DataFrame,
    rng: np.random.Generator | None = None,
) -> pd.DataFrame:
    """Generation mix (MW per source) driven by demand shape and weather."""
    p = PROFILES[region_code]
    n = len(index)
    hour, _, dow = _local_hours(index)
    demand_shape = (
        0.74
        + 0.14 * _gauss(hour, 12.5, 3.5)
        + 0.32 * _gauss(hour, 20.0, 1.8)
        - 0.04 * _gauss(hour, 3.5, 1.8)
        + 0.05 * _gauss(hour, 9.0, 1.5)
    )
    temp = weather["temperature"].to_numpy()
    demand = p.base_demand_mw * demand_shape * (1 + 0.006 * (temp - 27.0))
    demand *= np.where(dow >= 5, 0.96, 1.0)
    if rng is not None:
        demand *= 1 + _ar1(n, 0.9, 0.006, rng)

    base = p.base_demand_mw
    radiation = weather["radiation"].to_numpy()
    wind_speed = weather["wind_speed"].to_numpy()
    wind_frac = np.clip((wind_speed / (p.mean_wind_kmh * 1.5)) ** 3, 0, 1) if p.mean_wind_kmh else 0
    evening = _gauss(hour, 20.0, 2.0)

    gen = {
        "solar": p.solar * base * radiation / PEAK_RADIATION,
        "wind": p.wind * base * wind_frac,
        "hydro": p.hydro * base * (0.9 + 0.15 * _gauss(hour, 20.0, 2.5)),
        "nuclear": np.full(n, p.nuclear * base),
        "gas": p.gas * base * (0.5 + 0.5 * evening),
        "biomass": np.full(n, p.biomass * base),
        "imports": p.imports * base * (0.8 + 0.4 * _gauss(hour, 20.0, 3.0)),
        "other": np.full(n, 0.005 * base),
        "oil": 0.002 * base * evening,
    }
    residual = demand - sum(gen.values())
    gen["coal"] = np.maximum(residual, p.min_coal * demand)
    return pd.DataFrame({f: np.round(gen[f], 1) for f in FUEL_TYPES}, index=index)


def intensity_from_generation(gen: pd.DataFrame) -> np.ndarray:
    factors = np.array([DEFAULT_EMISSION_FACTORS[f] for f in FUEL_TYPES])
    mw = gen[list(FUEL_TYPES)].to_numpy(dtype=float)
    return (mw @ factors) / mw.sum(axis=1)


def generate_region_series(
    region_code: str,
    start: datetime,
    periods: int,
    seed: int = 42,
    freq: str = "30min",
) -> pd.DataFrame:
    """One region's history: timestamp, intensity, fuel MW columns, weather."""
    rng = np.random.default_rng(seed + REGION_CODES.index(region_code) * 1009)
    index = pd.date_range(pd.Timestamp(start).tz_convert("UTC"), periods=periods, freq=freq, name="timestamp")
    weather = synthetic_weather(region_code, index, rng)
    gen = synthetic_generation(region_code, index, weather, rng)
    intensity = intensity_from_generation(gen)
    df = pd.concat([gen, weather], axis=1)
    df["intensity"] = np.round(intensity, 2)
    df["total"] = gen.sum(axis=1).round(1)
    renew = gen[["hydro", "solar", "wind", "biomass"]].sum(axis=1)
    df["renewable_share"] = (renew / df["total"]).round(4)
    df["region_code"] = region_code
    return df.reset_index()


def generate_dataset(
    days: int = 30,
    end: datetime | None = None,
    regions: tuple[str, ...] = REGION_CODES,
    seed: int = 42,
) -> pd.DataFrame:
    """``days`` × 48 intervals/day × len(regions) rows, ending at the latest completed slot."""
    end_slot = floor_to_slot(end or utcnow())
    periods = days * 48
    start = end_slot - timedelta(minutes=30 * (periods - 1))
    frames = [generate_region_series(code, start, periods, seed=seed) for code in regions]
    return pd.concat(frames, ignore_index=True)


def synthetic_observation(
    region_code: str,
    timestamp: datetime,
    weather: dict | None = None,
    seed: int | None = None,
) -> dict:
    """A single synthetic observation (fallback when live data is unavailable)."""
    index = pd.DatetimeIndex([pd.Timestamp(timestamp).tz_convert("UTC")], name="timestamp")
    rng = np.random.default_rng(seed)
    wx = synthetic_weather(region_code, index, rng)
    if weather:
        for key in WEATHER_FIELDS:
            if weather.get(key) is not None:
                wx[key] = float(weather[key])
    gen = synthetic_generation(region_code, index, wx, rng)
    row = {f: float(gen[f].iloc[0]) for f in FUEL_TYPES}
    row.update({k: float(wx[k].iloc[0]) for k in WEATHER_FIELDS})
    row["intensity"] = float(np.round(intensity_from_generation(gen)[0], 2))
    return row
