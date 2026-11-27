"""Carbon-intensity computation from a generation mix.

Intensity (gCO2eq/kWh) is the generation-weighted average of per-source
life-cycle emission factors:  CI = Σ (P_i · EF_i) / Σ P_i

Default factors are IPCC AR5 (WG III, Annex III) life-cycle medians, with an
approximate Indian-grid average for inter-regional imports. They are injected
via the constructor so they can be swapped (e.g. for CEA operational factors)
without touching the algorithm (Open/Closed principle).
"""
from __future__ import annotations

from collections.abc import Mapping

from app.core.domain import FUEL_TYPES, LOW_CARBON_FUELS, RENEWABLE_FUELS, GenerationMix
from app.utils.logging import get_logger

log = get_logger(__name__)

#: gCO2eq per kWh generated.
DEFAULT_EMISSION_FACTORS: dict[str, float] = {
    "coal": 820.0,
    "gas": 490.0,
    "oil": 650.0,
    "nuclear": 12.0,
    "hydro": 24.0,
    "solar": 45.0,
    "wind": 11.0,
    "biomass": 230.0,
    "other": 400.0,
    "imports": 710.0,  # approx. Indian national grid average
}


class CarbonIntensityCalculator:
    """Stateless calculator; safe to share across requests."""

    def __init__(self, emission_factors: Mapping[str, float] | None = None) -> None:
        self.factors = dict(DEFAULT_EMISSION_FACTORS)
        if emission_factors:
            self.factors.update(emission_factors)

    @staticmethod
    def _as_mapping(mix: GenerationMix | Mapping[str, float]) -> dict[str, float]:
        data = mix.as_dict() if isinstance(mix, GenerationMix) else dict(mix)
        cleaned: dict[str, float] = {}
        for fuel, value in data.items():
            if value is None:
                continue
            v = float(value)
            if v < 0:
                raise ValueError(f"Generation for '{fuel}' cannot be negative (got {v})")
            cleaned[fuel] = cleaned.get(fuel, 0.0) + v
        return cleaned

    def factor_for(self, fuel: str) -> float:
        if fuel in self.factors:
            return self.factors[fuel]
        log.warning("unknown_fuel_type", fuel=fuel)
        return self.factors["other"]

    def compute(self, mix: GenerationMix | Mapping[str, float]) -> float:
        """Return carbon intensity in gCO2eq/kWh. Raises ValueError for an empty mix."""
        data = self._as_mapping(mix)
        total = sum(data.values())
        if total <= 0:
            raise ValueError("Total generation must be positive to compute carbon intensity")
        weighted = sum(mw * self.factor_for(fuel) for fuel, mw in data.items())
        return round(weighted / total, 2)

    def breakdown(self, mix: GenerationMix | Mapping[str, float]) -> list[dict[str, float | str]]:
        """Per-source MW, share (%) and contribution to intensity (gCO2eq/kWh)."""
        data = self._as_mapping(mix)
        total = sum(data.values())
        if total <= 0:
            return []
        rows = []
        for fuel in sorted(data, key=lambda f: FUEL_TYPES.index(f) if f in FUEL_TYPES else 99):
            mw = data[fuel]
            share = mw / total
            rows.append(
                {
                    "fuel": fuel,
                    "generation_mw": round(mw, 2),
                    "share_pct": round(share * 100, 2),
                    "emission_factor": self.factor_for(fuel),
                    "intensity_contribution": round(share * self.factor_for(fuel), 2),
                }
            )
        return rows

    def renewable_share(self, mix: GenerationMix | Mapping[str, float]) -> float:
        data = self._as_mapping(mix)
        total = sum(data.values())
        return round(sum(v for k, v in data.items() if k in RENEWABLE_FUELS) / total, 4) if total > 0 else 0.0

    def low_carbon_share(self, mix: GenerationMix | Mapping[str, float]) -> float:
        data = self._as_mapping(mix)
        total = sum(data.values())
        return round(sum(v for k, v in data.items() if k in LOW_CARBON_FUELS) / total, 4) if total > 0 else 0.0

    @staticmethod
    def emissions_kg(energy_kwh: float, intensity_g_per_kwh: float) -> float:
        """Emissions (kgCO2eq) of consuming ``energy_kwh`` at the given intensity."""
        return energy_kwh * intensity_g_per_kwh / 1000.0


def intensity_band(intensity: float) -> str:
    """Qualitative band used by the mobile heatmap legend."""
    if intensity < 300:
        return "very_low"
    if intensity < 450:
        return "low"
    if intensity < 550:
        return "moderate"
    if intensity < 650:
        return "high"
    return "very_high"
