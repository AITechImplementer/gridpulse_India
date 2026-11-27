"""Tests for the greedy constraint-aware charging optimiser and validator."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest

from app.services.scheduler import (
    ChargingRequest,
    ForecastSlot,
    GreedyCarbonOptimizer,
    ScheduleValidator,
)
from app.services.scheduler.optimizer import merge_windows

T0 = datetime(2026, 12, 1, 0, 0, tzinfo=timezone.utc)
SLOT = timedelta(minutes=30)


def make_forecast(values: list[float], start: datetime = T0) -> list[ForecastSlot]:
    return [ForecastSlot(start + i * SLOT, v) for i, v in enumerate(values)]


def make_request(**overrides) -> ChargingRequest:
    params = dict(
        current_soc=50,
        target_soc=60,
        battery_capacity_kwh=40,
        max_charge_rate_kw=4,
        start_time=T0,
        deadline=T0 + timedelta(hours=3),
    )
    params.update(overrides)
    return ChargingRequest(**params)


@pytest.fixture
def optimizer() -> GreedyCarbonOptimizer:
    return GreedyCarbonOptimizer(ScheduleValidator())


def test_energy_and_slot_math() -> None:
    req = make_request(current_soc=20, target_soc=80, battery_capacity_kwh=40, max_charge_rate_kw=7.2)
    assert req.energy_required_kwh == pytest.approx(24.0)
    assert req.energy_per_slot_kwh == pytest.approx(3.6)
    assert req.slots_needed == 7  # ceil(24 / 3.6)


def test_efficiency_increases_grid_energy() -> None:
    req = make_request(charging_efficiency=0.8)
    assert req.grid_energy_kwh == pytest.approx(5.0)  # 4 kWh / 0.8
    assert req.slots_needed == 3  # ceil(5 / 2)


def test_picks_lowest_intensity_slots_in_chronological_order(optimizer) -> None:
    forecast = make_forecast([600, 300, 500, 200, 400, 700])
    result = optimizer.optimize(make_request(), forecast)  # needs 4 kWh = 2 slots of 2 kWh
    assert result.feasible is True
    assert result.slots_needed == 2
    assert [s.carbon_intensity for s in result.slots] == [300, 200]
    assert [s.start for s in result.slots] == sorted(s.start for s in result.slots)
    assert sum(s.energy_kwh for s in result.slots) == pytest.approx(4.0)


def test_carbon_saved_vs_immediate_charging(optimizer) -> None:
    forecast = make_forecast([600, 300, 500, 200, 400, 700])
    result = optimizer.optimize(make_request(), forecast)
    # optimal: 2 kWh @300 + 2 kWh @200 = 1.0 kg ; immediate: 2 @600 + 2 @300 = 1.8 kg
    assert result.total_emissions_kg == pytest.approx(1.0)
    assert result.immediate_emissions_kg == pytest.approx(1.8)
    assert result.carbon_saved_kg == pytest.approx(0.8)
    assert result.carbon_saved_pct == pytest.approx(44.44, abs=0.01)
    assert result.carbon_saved_kg >= 0


def test_partial_slot_goes_to_dirtiest_selected_slot(optimizer) -> None:
    # 5 kWh at 2 kWh/slot -> 3 slots, the last one only 1 kWh
    req = make_request(target_soc=62.5)
    result = optimizer.optimize(req, make_forecast([100, 500, 200, 300, 900, 900]))
    assert result.feasible
    energy = {s.carbon_intensity: s.energy_kwh for s in result.slots}
    assert energy == {100: pytest.approx(2.0), 200: pytest.approx(2.0), 300: pytest.approx(1.0)}


def test_slots_after_deadline_are_ignored(optimizer) -> None:
    forecast = make_forecast([800, 800, 800, 800, 800, 800, 10, 10])  # cheap slots after 3 h deadline
    result = optimizer.optimize(make_request(), forecast)
    assert result.feasible
    assert all(s.end <= T0 + timedelta(hours=3) for s in result.slots)
    assert all(s.carbon_intensity == 800 for s in result.slots)


def test_slots_before_start_time_are_ignored(optimizer) -> None:
    forecast = make_forecast([10, 10, 500, 400, 300, 600])
    req = make_request(start_time=T0 + timedelta(hours=1))
    result = optimizer.optimize(req, forecast)
    assert all(s.start >= T0 + timedelta(hours=1) for s in result.slots)


def test_infeasible_when_deadline_too_close(optimizer) -> None:
    req = make_request(current_soc=10, target_soc=100, deadline=T0 + timedelta(hours=1))
    result = optimizer.optimize(req, make_forecast([300] * 10))
    assert result.feasible is False
    assert result.reason and "deadline" in result.reason.lower()
    assert result.slots == []
    assert result.max_achievable_soc == pytest.approx(20.0)  # 10 % + (2 slots x 2 kWh) / 40 kWh


def test_infeasible_without_forecast(optimizer) -> None:
    result = optimizer.optimize(make_request(), [])
    assert result.feasible is False
    assert result.reason


def test_deadline_before_start_is_rejected(optimizer) -> None:
    req = make_request(deadline=T0 - timedelta(hours=1))
    result = optimizer.optimize(req, make_forecast([300] * 6))
    assert result.feasible is False
    assert result.reason


def test_already_charged_is_trivially_feasible(optimizer) -> None:
    result = optimizer.optimize(make_request(current_soc=80, target_soc=80), make_forecast([300] * 6))
    assert result.feasible is True
    assert result.slots == []
    assert result.energy_required_kwh == 0


def test_merge_windows_groups_consecutive_slots(optimizer) -> None:
    req = make_request(target_soc=70)  # 8 kWh -> 4 slots
    result = optimizer.optimize(req, make_forecast([100, 100, 900, 100, 100, 900]))
    windows = merge_windows(result.slots)
    assert len(windows) == 2
    assert [w.slot_count for w in windows] == [2, 2]
    assert windows[0].end == T0 + timedelta(hours=1)


def test_validator_flags_bad_requests() -> None:
    issues = ScheduleValidator().validate_request(make_request(max_charge_rate_kw=0))
    assert issues


def test_large_problem_is_fast(optimizer) -> None:
    import time

    forecast = make_forecast([300 + (i * 37) % 400 for i in range(96)])
    req = make_request(current_soc=5, target_soc=100, battery_capacity_kwh=100, max_charge_rate_kw=11,
                       deadline=T0 + timedelta(hours=48))
    t = time.perf_counter()
    result = optimizer.optimize(req, forecast)
    assert time.perf_counter() - t < 0.5  # SRS-NF-02: well under 3 s
    assert result.feasible
