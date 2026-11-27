"""Parse raw Grid-India / Open-Meteo payloads into structured domain objects.

Grid-India's response format is not formally documented and has changed over
time, so the generation parser is deliberately tolerant. It accepts:

* flat mappings:            {"coal": 61234, "solar": "12,345.6", ...}
* nested containers:        {"data": {...}} / {"generation": [...]} / {"result": ...}
* lists of records:         [{"fuel_type": "Thermal", "generation_mw": 61234}, ...]
* JSON delivered as bytes;  HTML or other non-JSON bodies raise ParseError.
"""
from __future__ import annotations

import json
import re
from datetime import datetime
from typing import Any

import numpy as np
import pandas as pd

from app.core.domain import FUEL_TYPES, WEATHER_FIELDS, GenerationMix, WeatherObservation
from app.utils.exceptions import ParseError
from app.utils.logging import get_logger
from app.utils.time import local_to_utc

log = get_logger(__name__)

FUEL_ALIASES: dict[str, str] = {
    "coal": "coal", "thermal": "coal", "lignite": "coal", "thermal_coal": "coal", "coal_lignite": "coal",
    "gas": "gas", "natural_gas": "gas", "gas_turbine": "gas", "naphtha_gas": "gas", "lng": "gas", "ccgt": "gas",
    "oil": "oil", "diesel": "oil", "naphtha": "oil", "liquid": "oil",
    "nuclear": "nuclear",
    "hydro": "hydro", "large_hydro": "hydro", "small_hydro": "hydro", "hydel": "hydro", "hydroelectric": "hydro",
    "solar": "solar", "solar_pv": "solar", "rooftop_solar": "solar",
    "wind": "wind", "onshore_wind": "wind",
    "biomass": "biomass", "bio": "biomass", "bagasse": "biomass", "biogas": "biomass",
    "other": "other", "others": "other", "misc": "other", "res_others": "other",
    "import": "imports", "imports": "imports", "net_import": "imports", "inter_regional": "imports",
    "inter_regional_exchange": "imports", "exchange": "imports",
}
NAME_KEYS = ("fuel", "fuel_type", "fueltype", "source", "type", "name", "category", "generation_type")
VALUE_KEYS = ("generation_mw", "generation", "value", "mw", "actual", "output", "quantity", "current")
CONTAINER_KEYS = ("generation", "generation_mix", "mix", "data", "sources", "result", "results", "records")
TIME_KEYS = ("timestamp", "time", "datetime", "date_time", "updated_at", "last_updated", "as_on")
OPEN_METEO_MAP = {
    "temperature_2m": "temperature",
    "wind_speed_10m": "wind_speed",
    "shortwave_radiation": "radiation",
    "cloud_cover": "cloud_cover",
}


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", str(name).strip().lower()).strip("_")


def normalise_fuel(name: str) -> str | None:
    slug = _slug(name)
    if slug in FUEL_ALIASES:
        return FUEL_ALIASES[slug]
    for alias, fuel in FUEL_ALIASES.items():  # e.g. "solar_generation_mw" -> solar
        if slug.startswith(alias + "_") or slug.endswith("_" + alias):
            return fuel
    return None


def to_float(value: Any) -> float | None:
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return None if np.isnan(value) else float(value)
    text = str(value).strip().replace(",", "")
    if text in {"", "-", "--", "NA", "N/A", "null"}:
        return None
    try:
        return float(text)
    except ValueError:
        return None


def _parse_time(value: Any) -> datetime | None:
    try:
        ts = pd.Timestamp(value)
    except (ValueError, TypeError):
        return None
    if pd.isna(ts):
        return None
    return local_to_utc(ts.to_pydatetime())


def _decode(raw: Any) -> Any:
    if isinstance(raw, (bytes, bytearray)):
        raw = raw.decode("utf-8", errors="replace")
    if isinstance(raw, str):
        try:
            return json.loads(raw)
        except ValueError as exc:
            snippet = raw.strip()[:80]
            raise ParseError("Grid-India returned a non-JSON response", details={"snippet": snippet}) from exc
    return raw


def _collect(node: Any, acc: dict[str, float], meta: dict[str, Any], depth: int = 0) -> None:
    if depth > 5:
        return
    if isinstance(node, list):
        for item in node:
            _collect(item, acc, meta, depth + 1)
        return
    if not isinstance(node, dict):
        return
    for key in TIME_KEYS:
        if key in node and "timestamp" not in meta:
            ts = _parse_time(node[key])
            if ts:
                meta["timestamp"] = ts
    name = next((node[k] for k in NAME_KEYS if k in node and isinstance(node[k], str)), None)
    if name is not None:  # record-style item
        fuel = normalise_fuel(name)
        value = next((to_float(node[k]) for k in VALUE_KEYS if k in node and to_float(node[k]) is not None), None)
        if fuel and value is not None:
            acc[fuel] = acc.get(fuel, 0.0) + value
        return
    for key, value in node.items():  # flat mapping
        fuel = normalise_fuel(key)
        number = to_float(value)
        if fuel and number is not None:
            acc[fuel] = acc.get(fuel, 0.0) + number
    for key in CONTAINER_KEYS:
        if key in node and isinstance(node[key], (dict, list)):
            _collect(node[key], acc, meta, depth + 1)


def parse_generation(raw: Any, region_code: str = "") -> GenerationMix:
    """Raw Grid-India payload → GenerationMix (MW). Raises ParseError when unusable."""
    if raw is None:
        raise ParseError("No generation payload received", details={"region": region_code})
    data = _decode(raw)
    acc: dict[str, float] = {}
    meta: dict[str, Any] = {}
    _collect(data, acc, meta)
    if acc.get("imports", 0.0) < 0:  # negative net import = export; exported energy is not consumed here
        acc["imports"] = 0.0
    for fuel, value in list(acc.items()):
        if value < 0:
            log.warning("negative_generation_clipped", region=region_code, fuel=fuel, value=value)
            acc[fuel] = 0.0
    mix = GenerationMix(**{f: acc.get(f, 0.0) for f in FUEL_TYPES}, timestamp=meta.get("timestamp"))
    if mix.total <= 0:
        raise ParseError("Generation payload contained no recognisable fuel values", details={"region": region_code})
    return mix


def parse_current_weather(payload: dict | None) -> WeatherObservation | None:
    if not payload or not isinstance(payload.get("current"), dict):
        return None
    cur = payload["current"]
    return WeatherObservation(**{OPEN_METEO_MAP[k]: to_float(cur.get(k)) for k in OPEN_METEO_MAP})


def weather_payload_to_frame(payload: dict | None, tz: str = "Asia/Kolkata") -> pd.DataFrame:
    """Open-Meteo hourly block → 30-minute UTC-indexed frame of WEATHER_FIELDS."""
    empty = pd.DataFrame(columns=list(WEATHER_FIELDS), index=pd.DatetimeIndex([], tz="UTC", name="timestamp"))
    if not payload or not isinstance(payload.get("hourly"), dict):
        return empty
    hourly = payload["hourly"]
    times = hourly.get("time") or []
    if not times:
        return empty
    index = pd.DatetimeIndex(pd.to_datetime(times))
    tzname = payload.get("timezone") or tz
    index = (index.tz_localize(tzname, ambiguous="NaT", nonexistent="NaT") if index.tz is None else index).tz_convert("UTC")
    frame = pd.DataFrame(
        {OPEN_METEO_MAP[k]: pd.to_numeric(pd.Series(hourly.get(k, [None] * len(times))), errors="coerce").to_numpy()
         for k in OPEN_METEO_MAP},
        index=index,
    )
    frame = frame[frame.index.notna()]
    frame.index.name = "timestamp"
    frame = frame[~frame.index.duplicated()].sort_index()
    return frame.resample("30min").mean().interpolate(method="time", limit_direction="both")
