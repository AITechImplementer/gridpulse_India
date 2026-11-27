"""Time helpers. All timestamps are stored and computed in UTC; India local time is Asia/Kolkata."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")
SLOT_MINUTES = 30
SLOT = timedelta(minutes=SLOT_MINUTES)


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def ensure_utc(dt: datetime) -> datetime:
    """Return a tz-aware UTC datetime (naive values are assumed to already be UTC)."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def local_to_utc(dt: datetime, tz: ZoneInfo = IST) -> datetime:
    """Interpret naive datetimes as India local time; convert aware ones to UTC."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=tz)
    return dt.astimezone(timezone.utc)


def floor_to_slot(dt: datetime, minutes: int = SLOT_MINUTES) -> datetime:
    dt = ensure_utc(dt)
    discard = timedelta(minutes=dt.minute % minutes, seconds=dt.second, microseconds=dt.microsecond)
    return dt - discard


def ceil_to_slot(dt: datetime, minutes: int = SLOT_MINUTES) -> datetime:
    floored = floor_to_slot(dt, minutes)
    return floored if floored == ensure_utc(dt) else floored + timedelta(minutes=minutes)
