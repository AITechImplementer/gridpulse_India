"""Tests for carbon-intensity computation from the generation mix."""
from __future__ import annotations

import pytest

from app.services.carbon_calculator import (
    DEFAULT_EMISSION_FACTORS,
    CarbonIntensityCalculator,
    intensity_band,
)


@pytest.fixture
def calc() -> CarbonIntensityCalculator:
    return CarbonIntensityCalculator()


def test_pure_coal_equals_coal_factor(calc) -> None:
    assert calc.compute({"coal": 1000}) == pytest.approx(DEFAULT_EMISSION_FACTORS["coal"])


def test_weighted_average(calc) -> None:
    # 50% coal (820) + 50% solar (45) = 432.5
    assert calc.compute({"coal": 500, "solar": 500}) == pytest.approx(432.5)


def test_breakdown_contributions_sum_to_intensity(calc) -> None:
    mix = {"coal": 600, "gas": 50, "hydro": 150, "solar": 120, "wind": 80}
    breakdown = calc.breakdown(mix)
    total_contrib = sum(item["intensity_contribution"] for item in breakdown)
    assert total_contrib == pytest.approx(calc.compute(mix), abs=0.05)
    assert sum(item["share_pct"] for item in breakdown) == pytest.approx(100, abs=0.05)


def test_renewable_and_low_carbon_share(calc) -> None:
    mix = {"coal": 500, "solar": 200, "wind": 100, "nuclear": 100, "hydro": 100}
    assert calc.renewable_share(mix) == pytest.approx(0.4)  # solar + wind + hydro
    assert calc.low_carbon_share(mix) == pytest.approx(0.5)  # + nuclear


def test_emissions_kg(calc) -> None:
    assert calc.emissions_kg(10, 500) == pytest.approx(5.0)


def test_unknown_fuel_uses_other_factor(calc) -> None:
    assert calc.factor_for("mystery") == DEFAULT_EMISSION_FACTORS["other"]


def test_negative_generation_rejected(calc) -> None:
    with pytest.raises(ValueError):
        calc.compute({"coal": -5, "solar": 10})


def test_zero_total_rejected(calc) -> None:
    with pytest.raises(ValueError):
        calc.compute({"coal": 0})


def test_custom_factors() -> None:
    calc = CarbonIntensityCalculator({**DEFAULT_EMISSION_FACTORS, "coal": 1000})
    assert calc.compute({"coal": 1}) == pytest.approx(1000)


@pytest.mark.parametrize(
    ("value", "band"),
    [(150, "very_low"), (350, "low"), (500, "moderate"), (600, "high"), (720, "very_high")],
)
def test_intensity_band(value: float, band: str) -> None:
    assert intensity_band(value) == band
