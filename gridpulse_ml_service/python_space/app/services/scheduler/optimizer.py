"""Greedy constraint-aware EV charging optimiser.

Algorithm (30-minute slots):
 1. energy_required = (target_soc - current_soc) / 100 × battery_capacity
    (grid energy = energy_required / charging_efficiency; efficiency defaults to 1.0)
 2. slots_needed = ceil(grid_energy / (max_charge_rate × 0.5))
 3. keep forecast slots that start at/after the earliest start and end by the deadline
 4. sort by carbon intensity ascending (ties → earlier slot first)
 5. select the N lowest-intensity slots
 6. verify feasibility (energy met + deadline respected) with ScheduleValidator
 7. if infeasible → feasible=False with an explicit reason (SWR-13)
 8. sort the selected slots chronologically
 9. compute carbon saved vs. charging immediately (first N available slots)

Because every slot delivers the same maximum energy and emissions are linear in
intensity, picking the N cheapest slots is optimal for this problem; the one
partial slot is placed in the highest-intensity selected slot, which minimises
total emissions.
"""
from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, field
from datetime import datetime, timedelta

from app.services.scheduler.validator import ScheduleValidator
from app.utils.time import ceil_to_slot, ensure_utc

SLOT_MINUTES = 30
SLOT_HOURS = SLOT_MINUTES / 60.0
SLOT_DELTA = timedelta(minutes=SLOT_MINUTES)
EPS = 1e-9


@dataclass(frozen=True)
class ForecastSlot:
    start: datetime
    intensity: float  # gCO2eq/kWh

    @property
    def end(self) -> datetime:
        return self.start + SLOT_DELTA


@dataclass(frozen=True)
class ChargingRequest:
    current_soc: float  # %
    target_soc: float  # %
    battery_capacity_kwh: float
    max_charge_rate_kw: float
    deadline: datetime
    start_time: datetime  # earliest time charging may begin (usually "now")
    charging_efficiency: float = 1.0

    @property
    def energy_required_kwh(self) -> float:
        return max(0.0, (self.target_soc - self.current_soc) / 100.0 * self.battery_capacity_kwh)

    @property
    def grid_energy_kwh(self) -> float:
        return self.energy_required_kwh / self.charging_efficiency

    @property
    def energy_per_slot_kwh(self) -> float:
        return self.max_charge_rate_kw * SLOT_HOURS

    @property
    def slots_needed(self) -> int:
        if self.grid_energy_kwh <= EPS:
            return 0
        return math.ceil(self.grid_energy_kwh / self.energy_per_slot_kwh - 1e-9)


@dataclass
class ScheduledSlot:
    start: datetime
    end: datetime
    energy_kwh: float
    carbon_intensity: float
    emissions_kg: float


@dataclass
class ChargingWindow:
    """Consecutive scheduled slots merged into one plug-in session."""

    start: datetime
    end: datetime
    slot_count: int
    energy_kwh: float
    avg_carbon_intensity: float
    emissions_kg: float


@dataclass
class ScheduleResult:
    feasible: bool
    reason: str | None
    energy_required_kwh: float
    grid_energy_kwh: float
    slots_needed: int
    available_slots: int
    slots: list[ScheduledSlot] = field(default_factory=list)
    windows: list[ChargingWindow] = field(default_factory=list)
    total_emissions_kg: float = 0.0
    immediate_emissions_kg: float = 0.0
    carbon_saved_kg: float = 0.0
    carbon_saved_pct: float = 0.0
    weighted_avg_intensity: float | None = None
    immediate_avg_intensity: float | None = None
    charging_complete_at: datetime | None = None
    max_achievable_soc: float | None = None
    issues: list[str] = field(default_factory=list)


def _emissions(energy_kwh: float, intensity: float) -> float:
    return energy_kwh * intensity / 1000.0


def _allocate(slots: Sequence[ForecastSlot], total_kwh: float, per_slot: float, partial_on: ForecastSlot | None):
    """Full energy in every slot except ``partial_on`` which receives the remainder."""
    n = len(slots)
    remainder = total_kwh - (n - 1) * per_slot if n else 0.0
    out = []
    for s in slots:
        e = remainder if s is partial_on else per_slot
        out.append(ScheduledSlot(s.start, s.end, round(e, 4), round(s.intensity, 2), _emissions(e, s.intensity)))
    return out


def merge_windows(slots: Sequence[ScheduledSlot]) -> list[ChargingWindow]:
    windows: list[ChargingWindow] = []
    group: list[ScheduledSlot] = []

    def flush() -> None:
        if not group:
            return
        energy = sum(s.energy_kwh for s in group)
        emissions = sum(s.emissions_kg for s in group)
        windows.append(
            ChargingWindow(
                start=group[0].start,
                end=group[-1].end,
                slot_count=len(group),
                energy_kwh=round(energy, 4),
                avg_carbon_intensity=round(emissions * 1000 / energy, 2) if energy > 0 else 0.0,
                emissions_kg=round(emissions, 4),
            )
        )

    for s in slots:
        if group and s.start != group[-1].end:
            flush()
            group = []
        group.append(s)
    flush()
    return windows


class GreedyCarbonOptimizer:
    """Selects the lowest-carbon slots that satisfy the user's energy and deadline constraints."""

    def __init__(self, validator: ScheduleValidator | None = None) -> None:
        self.validator = validator or ScheduleValidator()

    def eligible_slots(self, request: ChargingRequest, forecast: Sequence[ForecastSlot]) -> list[ForecastSlot]:
        earliest = ceil_to_slot(request.start_time, SLOT_MINUTES)
        deadline = ensure_utc(request.deadline)
        unique = {ensure_utc(s.start): s for s in forecast}
        return [
            ForecastSlot(start, s.intensity)
            for start, s in sorted(unique.items())
            if start >= earliest and start + SLOT_DELTA <= deadline
        ]

    def optimize(self, request: ChargingRequest, forecast: Sequence[ForecastSlot]) -> ScheduleResult:
        # Step 1-2: energy & slot count
        energy = request.energy_required_kwh
        grid_energy = request.grid_energy_kwh
        per_slot = request.energy_per_slot_kwh
        needed = request.slots_needed

        base = dict(
            energy_required_kwh=round(energy, 4),
            grid_energy_kwh=round(grid_energy, 4),
            slots_needed=needed,
        )

        request_issues = self.validator.validate_request(request)
        if request_issues:
            return ScheduleResult(feasible=False, reason=request_issues[0], available_slots=0,
                                  issues=request_issues, **base)

        # Step 3: slots before the deadline
        eligible = self.eligible_slots(request, forecast)
        base["available_slots"] = len(eligible)

        if needed == 0:
            return ScheduleResult(feasible=True, reason="Battery is already at or above the target state of charge",
                                  max_achievable_soc=request.current_soc, **base)

        max_soc = min(
            100.0,
            request.current_soc
            + len(eligible) * per_slot * request.charging_efficiency / request.battery_capacity_kwh * 100.0,
        )
        base["max_achievable_soc"] = round(max_soc, 2)

        if len(eligible) < needed:
            hours_needed = needed * SLOT_HOURS
            reason = (
                f"Not enough time before the deadline: {needed} half-hour slots ({hours_needed:.1f} h) are needed "
                f"at {request.max_charge_rate_kw:g} kW but only {len(eligible)} are available"
            )
            if not forecast:
                reason = "No forecast data available for the requested window"
            reason += f". Maximum reachable state of charge by the deadline is {max_soc:.1f}%."
            return ScheduleResult(feasible=False, reason=reason, **base)

        # Step 4-5: N lowest-intensity slots (ties -> earlier first)
        ranked = sorted(eligible, key=lambda s: (s.intensity, s.start))
        chosen = ranked[:needed]
        partial_on = max(chosen, key=lambda s: (s.intensity, s.start))

        # Step 8: chronological order
        chosen_sorted = sorted(chosen, key=lambda s: s.start)
        slots = _allocate(chosen_sorted, grid_energy, per_slot, partial_on)

        # Step 6-7: feasibility verification
        issues = self.validator.validate_schedule(request, slots)
        if issues:
            return ScheduleResult(feasible=False, reason=issues[0], issues=issues, **base)

        # Step 9: baseline = charge immediately in the first N available slots
        immediate = eligible[:needed]
        baseline = _allocate(immediate, grid_energy, per_slot, immediate[-1])
        total = sum(s.emissions_kg for s in slots)
        immediate_total = sum(s.emissions_kg for s in baseline)
        saved = immediate_total - total

        return ScheduleResult(
            feasible=True,
            reason=None,
            slots=slots,
            windows=merge_windows(slots),
            total_emissions_kg=round(total, 4),
            immediate_emissions_kg=round(immediate_total, 4),
            carbon_saved_kg=round(saved, 4),
            carbon_saved_pct=round(saved / immediate_total * 100, 2) if immediate_total > 0 else 0.0,
            weighted_avg_intensity=round(total * 1000 / grid_energy, 2),
            immediate_avg_intensity=round(immediate_total * 1000 / grid_energy, 2),
            charging_complete_at=slots[-1].end,
            **base,
        )
