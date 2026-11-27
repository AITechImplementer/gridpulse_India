"""Shared domain vocabulary (fuel types, weather fields, value objects).

Kept dependency-free so that models, services, ML code and ingestion can all
import it without circular imports.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime

#: Canonical generation sources tracked by the service (values are MW).
FUEL_TYPES: tuple[str, ...] = (
    "coal",
    "gas",
    "oil",
    "nuclear",
    "hydro",
    "solar",
    "wind",
    "biomass",
    "other",
    "imports",
)
RENEWABLE_FUELS: frozenset[str] = frozenset({"hydro", "solar", "wind", "biomass"})
LOW_CARBON_FUELS: frozenset[str] = RENEWABLE_FUELS | {"nuclear"}

#: Weather covariates used as model features.
WEATHER_FIELDS: tuple[str, ...] = ("temperature", "wind_speed", "radiation", "cloud_cover")


@dataclass
class GenerationMix:
    """Instantaneous generation by source, in MW."""

    coal: float = 0.0
    gas: float = 0.0
    oil: float = 0.0
    nuclear: float = 0.0
    hydro: float = 0.0
    solar: float = 0.0
    wind: float = 0.0
    biomass: float = 0.0
    other: float = 0.0
    imports: float = 0.0
    timestamp: datetime | None = field(default=None, compare=False)

    def as_dict(self) -> dict[str, float]:
        data = asdict(self)
        data.pop("timestamp", None)
        return {k: float(v) for k, v in data.items()}

    @property
    def total(self) -> float:
        return float(sum(self.as_dict().values()))


@dataclass
class WeatherObservation:
    temperature: float | None = None  # °C
    wind_speed: float | None = None  # km/h at 10 m
    radiation: float | None = None  # shortwave W/m²
    cloud_cover: float | None = None  # %

    def as_dict(self) -> dict[str, float | None]:
        return asdict(self)
