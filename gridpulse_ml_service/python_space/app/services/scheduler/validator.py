"""Feasibility checks for charging requests and produced schedules (SWR-13)."""
from __future__ import annotations

from typing import TYPE_CHECKING

from app.utils.time import ceil_to_slot, ensure_utc

if TYPE_CHECKING:  # pragma: no cover
    from app.services.scheduler.optimizer import ChargingRequest, ScheduledSlot

TOLERANCE_KWH = 1e-6


class ScheduleValidator:
    """Pure functions returning human-readable issues (empty list = valid)."""

    def validate_request(self, req: ChargingRequest) -> list[str]:
        issues: list[str] = []
        if not 0 <= req.current_soc <= 100:
            issues.append("current_soc must be between 0 and 100")
        if not 0 <= req.target_soc <= 100:
            issues.append("target_soc must be between 0 and 100")
        if req.target_soc < req.current_soc:
            issues.append("target_soc must be greater than or equal to current_soc")
        if req.battery_capacity_kwh <= 0:
            issues.append("battery_capacity_kwh must be positive")
        if req.max_charge_rate_kw <= 0:
            issues.append("max_charge_rate_kw must be positive")
        if not 0 < req.charging_efficiency <= 1:
            issues.append("charging_efficiency must be in (0, 1]")
        if ensure_utc(req.deadline) <= ensure_utc(req.start_time):
            issues.append("The deadline must be later than the charging start time")
        return issues

    def validate_schedule(self, req: ChargingRequest, slots: list[ScheduledSlot]) -> list[str]:
        issues: list[str] = []
        delivered = sum(s.energy_kwh for s in slots)
        if delivered + TOLERANCE_KWH < req.grid_energy_kwh - 1e-3:
            issues.append(
                f"Schedule delivers {delivered:.2f} kWh but {req.grid_energy_kwh:.2f} kWh is required"
            )
        deadline = ensure_utc(req.deadline)
        earliest = ceil_to_slot(req.start_time)
        per_slot_max = req.energy_per_slot_kwh + TOLERANCE_KWH
        starts = set()
        for s in slots:
            if ensure_utc(s.end) > deadline:
                issues.append(f"Slot starting {s.start.isoformat()} ends after the deadline")
            if ensure_utc(s.start) < earliest:
                issues.append(f"Slot starting {s.start.isoformat()} is before the earliest start time")
            if s.energy_kwh > per_slot_max:
                issues.append(f"Slot starting {s.start.isoformat()} exceeds the charger's maximum energy per slot")
            if s.energy_kwh < 0:
                issues.append(f"Slot starting {s.start.isoformat()} has negative energy")
            if s.start in starts:
                issues.append(f"Slot starting {s.start.isoformat()} is scheduled twice")
            starts.add(s.start)
        return issues
