"""Daily CEA energy totals -> 30-minute generation profiles (energy-conserving).

CEA publishes *daily* energy (MU) per fuel per region. The forecaster and the
scheduler work on 30-minute slots, so each day is disaggregated into 48 slots:

* **solar**   shaped by Open-Meteo shortwave radiation at a representative solar
              cluster of the region (e.g. Bhadla for NR, Pavagada for SR)
* **wind**    shaped by wind-speed^3 at a representative wind cluster (blended 70/30
              with a flat profile because 10 m wind is a noisy proxy for hub height)
* **nuclear, biomass/other RES** flat (must-run / base-load)
* **coal**    follows the residual demand (template load - solar - wind - must-run)
              with a 55 % technical-minimum floor, so it backs down at solar noon
* **hydro, gas, diesel** peaking - follow residual demand above its daily minimum

Every fuel's 48 slot values average to exactly its CEA daily energy / 24 h, i.e.
**daily totals are conserved exactly** (verified in tests); only the *intra-day
shape* is modelled. Rows produced this way are tagged ``source="cea"``.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any

import numpy as np
import pandas as pd

from app.core.domain import FUEL_TYPES, RENEWABLE_FUELS, WEATHER_FIELDS
from app.ingestion.cea import MU_TO_AVG_MW
from app.ingestion.fetchers import HttpFetcher
from app.ingestion.parser import OPEN_METEO_MAP
from app.ingestion.regions import Region, get_region
from app.ingestion.synthetic import climatological_weather
from app.services.carbon_calculator import CarbonIntensityCalculator
from app.utils.logging import get_logger
from app.utils.time import IST

log = get_logger(__name__)

SLOTS_PER_DAY = 48
COAL_TECH_MIN = 0.55
WIND_SHAPE_WEIGHT = 0.7

#: Representative all-India load shape by IST hour (mean = 1). Modelled template:
#: night trough, morning ramp, solar-hour plateau and the 19:00-20:00 evening peak.
LOAD_TEMPLATE_IST = np.array([
    0.93, 0.90, 0.88, 0.87, 0.87, 0.89, 0.93, 0.97, 1.00, 1.03, 1.05, 1.06,
    1.05, 1.04, 1.04, 1.03, 1.02, 1.02, 1.06, 1.10, 1.09, 1.06, 1.01, 0.97,
])
LOAD_TEMPLATE_IST = LOAD_TEMPLATE_IST / LOAD_TEMPLATE_IST.mean()


@dataclass(frozen=True)
class Site:
    name: str
    lat: float
    lon: float


#: Representative RE clusters per region (approximate coordinates).
RE_SITES: dict[str, dict[str, Site]] = {
    "NR": {"solar": Site("Bhadla, Rajasthan", 27.53, 71.92), "wind": Site("Jaisalmer, Rajasthan", 26.91, 70.91)},
    "WR": {"solar": Site("Khavda, Gujarat", 23.90, 69.70), "wind": Site("Kutch, Gujarat", 23.25, 69.67)},
    "SR": {"solar": Site("Pavagada, Karnataka", 14.10, 77.28), "wind": Site("Muppandal, Tamil Nadu", 8.26, 77.55)},
    "ER": {"solar": Site("Patna, Bihar", 25.59, 85.14), "wind": Site("Kolkata, West Bengal", 22.57, 88.36)},
    "NER": {"solar": Site("Guwahati, Assam", 26.14, 91.74), "wind": Site("Guwahati, Assam", 26.14, 91.74)},
}


def day_index(day: date) -> pd.DatetimeIndex:
    """48 UTC slot-start timestamps covering the IST calendar day ``day``."""
    start = datetime.combine(day, time(0, 0), tzinfo=IST)
    return pd.date_range(pd.Timestamp(start).tz_convert("UTC"), periods=SLOTS_PER_DAY, freq="30min", name="timestamp")


def _ist_hours(index: pd.DatetimeIndex) -> np.ndarray:
    local = index.tz_convert("Asia/Kolkata")
    return (local.hour + local.minute / 60.0).to_numpy(dtype=float) + 0.25  # slot mid-point


def _load_shape(index: pd.DatetimeIndex) -> np.ndarray:
    hours = _ist_hours(index)
    grid = np.arange(25) + 0.5
    vals = np.append(LOAD_TEMPLATE_IST, LOAD_TEMPLATE_IST[0])
    shape = np.interp(hours, grid, vals, period=24)
    return shape / shape.mean()


def _normalise(weights: np.ndarray, fallback: np.ndarray | None = None) -> np.ndarray:
    w = np.nan_to_num(np.asarray(weights, dtype=float), nan=0.0).clip(min=0.0)
    if w.sum() <= 1e-9:
        if fallback is None:
            return np.ones_like(w)
        return _normalise(fallback)
    return w / w.mean()


def _clear_sky_shape(index: pd.DatetimeIndex) -> np.ndarray:
    hours = _ist_hours(index)
    return np.clip(np.sin(np.pi * (hours - 6.0) / 12.5), 0, None) ** 1.2


def profile_day(
    region_code: str,
    day: date,
    mix_mu: dict[str, float],
    weather: pd.DataFrame | None = None,
    solar_radiation: pd.Series | None = None,
    wind_speed: pd.Series | None = None,
    calculator: CarbonIntensityCalculator | None = None,
) -> pd.DataFrame:
    """48-row frame (UTC index) of MW per fuel, intensity and weather for one IST day."""
    calc = calculator or CarbonIntensityCalculator()
    index = day_index(day)
    avg_mw = {f: float(mix_mu.get(f, 0.0) or 0.0) * MU_TO_AVG_MW for f in FUEL_TYPES}
    total_avg = sum(avg_mw.values())

    solar_w = _normalise(
        solar_radiation.reindex(index).to_numpy() if solar_radiation is not None else np.zeros(len(index)),
        fallback=_clear_sky_shape(index),
    )
    if wind_speed is not None and wind_speed.reindex(index).notna().any():
        ws = wind_speed.reindex(index).interpolate(limit_direction="both").to_numpy()
        wind_w = WIND_SHAPE_WEIGHT * _normalise(ws ** 3) + (1 - WIND_SHAPE_WEIGHT)
    else:
        wind_w = np.ones(len(index))

    profiles: dict[str, np.ndarray] = {
        "solar": avg_mw["solar"] * solar_w,
        "wind": avg_mw["wind"] * wind_w,
    }
    for f in ("nuclear", "biomass", "other", "imports"):
        profiles[f] = np.full(len(index), avg_mw[f])

    demand = total_avg * _load_shape(index)
    must_run = sum(profiles[f] for f in ("solar", "wind", "nuclear", "biomass", "other", "imports"))
    residual = np.clip(demand - must_run, 0.05 * max(total_avg, 1.0), None)
    coal_w = np.maximum(residual, COAL_TECH_MIN * residual.max())
    peak_w = residual - residual.min() + 0.25 * residual.mean()
    profiles["coal"] = avg_mw["coal"] * _normalise(coal_w)
    for f in ("hydro", "gas", "oil"):
        profiles[f] = avg_mw[f] * _normalise(peak_w)

    gen = pd.DataFrame({f: profiles[f] for f in FUEL_TYPES}, index=index)
    gen["intensity"] = [calc.compute(row) for row in gen[list(FUEL_TYPES)].to_dict(orient="records")]
    gen["total"] = gen[list(FUEL_TYPES)].sum(axis=1)
    gen["renewable_share"] = gen[list(RENEWABLE_FUELS)].sum(axis=1) / gen["total"].replace(0, np.nan)

    climate = climatological_weather(region_code, index)
    if weather is not None and not weather.empty:
        wx = weather.reindex(index)[list(WEATHER_FIELDS)].astype(float).fillna(climate)
    else:
        wx = climate
    for w in WEATHER_FIELDS:
        gen[w] = wx[w].to_numpy()
    gen["region_code"] = region_code
    gen = gen.reset_index()
    return gen


def daily_intensity(mix_mu: dict[str, float], calculator: CarbonIntensityCalculator | None = None) -> float:
    """Generation-weighted intensity of the whole day (independent of the intra-day shape)."""
    return (calculator or CarbonIntensityCalculator()).compute({f: float(v) for f, v in mix_mu.items()})


# --------------------------------------------------------------------------
# Weather for the profiles (Open-Meteo, no key): region city + solar + wind site
# --------------------------------------------------------------------------
def _hourly_to_slots(block: dict[str, Any]) -> pd.DataFrame:
    hourly = block.get("hourly") or {}
    times = hourly.get("time") or []
    if not times:
        return pd.DataFrame(columns=list(WEATHER_FIELDS))
    idx = pd.DatetimeIndex(pd.to_datetime(times)).tz_localize("UTC")
    frame = pd.DataFrame(
        {OPEN_METEO_MAP[k]: pd.to_numeric(pd.Series(hourly.get(k, [None] * len(times))), errors="coerce").to_numpy()
         for k in OPEN_METEO_MAP},
        index=idx,
    )
    # Open-Meteo radiation is the mean over the *preceding* hour -> centre it at H-30min.
    rad = frame["radiation"].copy()
    rad.index = rad.index - pd.Timedelta(minutes=30)
    slots = pd.date_range(idx.min() - pd.Timedelta(minutes=30), idx.max(), freq="30min")
    out = frame.drop(columns=["radiation"]).reindex(slots.union(idx)).interpolate(method="time", limit_area="inside")
    out["radiation"] = rad.reindex(out.index.union(rad.index)).interpolate(method="time", limit_area="inside")
    out = out.reindex(slots)
    out.index.name = "timestamp"
    return out[list(WEATHER_FIELDS)]


class ProfileWeatherFetcher(HttpFetcher):
    """Hourly historical weather for a region's city and its RE clusters in one Open-Meteo call."""

    VARIABLES = "temperature_2m,wind_speed_10m,shortwave_radiation,cloud_cover"

    def __init__(
        self,
        forecast_url: str = "https://api.open-meteo.com/v1/forecast",
        archive_url: str = "https://archive-api.open-meteo.com/v1/archive",
        **kwargs: Any,
    ) -> None:
        super().__init__(**kwargs)
        self.forecast_url = forecast_url
        self.archive_url = archive_url

    async def fetch(self, region: Region, start: date, end: date) -> dict[str, pd.DataFrame] | None:
        sites = RE_SITES.get(region.code, {})
        points = [(region.lat, region.lon), (sites["solar"].lat, sites["solar"].lon), (sites["wind"].lat, sites["wind"].lon)]
        params = {
            "latitude": ",".join(f"{p[0]:.4f}" for p in points),
            "longitude": ",".join(f"{p[1]:.4f}" for p in points),
            "hourly": self.VARIABLES,
            # one extra day either side so IST-day slots are fully covered in UTC
            "start_date": (start - timedelta(days=1)).isoformat(),
            "end_date": (end + timedelta(days=1)).isoformat(),
            "timezone": "GMT",
        }
        today = datetime.now(IST).date()
        # The forecast API serves roughly the last ~3 months; older ranges use the ERA5 archive.
        urls = [self.forecast_url, self.archive_url] if (today - start).days <= 85 else [self.archive_url, self.forecast_url]
        for url in urls:
            resp = await self._get(url, params=params, label=f"open_meteo_hist:{region.code}")
            if resp is None:
                continue
            try:
                data = resp.json()
            except ValueError:
                continue
            blocks = data if isinstance(data, list) else [data]
            if len(blocks) < 3:
                continue
            return {"region": _hourly_to_slots(blocks[0]), "solar": _hourly_to_slots(blocks[1]),
                    "wind": _hourly_to_slots(blocks[2]), "url": url}
        log.warning("profile_weather_unavailable", region=region.code, start=start.isoformat(), end=end.isoformat())
        return None


def profile_region_days(
    region_code: str,
    days_mix: dict[date, dict[str, float]],
    weather: dict[str, Any] | None,
    calculator: CarbonIntensityCalculator | None = None,
) -> pd.DataFrame:
    """Profile many days of one region using a shared weather payload."""
    get_region(region_code)
    frames = []
    for day, mix in sorted(days_mix.items()):
        frames.append(
            profile_day(
                region_code, day, mix,
                weather=(weather or {}).get("region"),
                solar_radiation=(weather or {}).get("solar", pd.DataFrame()).get("radiation") if weather else None,
                wind_speed=(weather or {}).get("wind", pd.DataFrame()).get("wind_speed") if weather else None,
                calculator=calculator,
            )
        )
    return pd.concat(frames, ignore_index=True) if frames else pd.DataFrame()
