"""Data-staleness helper (SRS-F-10: show a staleness banner when data is old)."""
from __future__ import annotations

from datetime import datetime
from typing import Any

from app.utils.time import ensure_utc, utcnow


def build_freshness(latest: datetime | str | None, stale_after_minutes: int) -> dict[str, Any]:
    if latest is None:
        return {"latest_observation": None, "staleness_minutes": None, "is_stale": True}
    if isinstance(latest, str):
        latest = datetime.fromisoformat(latest)
    latest = ensure_utc(latest)
    minutes = max(0.0, (utcnow() - latest).total_seconds() / 60.0)
    return {
        "latest_observation": latest,
        "staleness_minutes": round(minutes, 1),
        "is_stale": minutes > stale_after_minutes,
    }
