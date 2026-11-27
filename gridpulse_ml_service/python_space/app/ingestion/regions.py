"""The five Regional Load Despatch Centre (RLDC) regions of the Indian grid."""
from __future__ import annotations

from dataclasses import dataclass, field

from app.utils.exceptions import RegionNotFoundError


@dataclass(frozen=True)
class Region:
    code: str
    name: str
    city: str  # reference city used for weather lookups
    lat: float
    lon: float
    timezone: str = "Asia/Kolkata"
    states: tuple[str, ...] = field(default_factory=tuple)


REGIONS: dict[str, Region] = {
    "NR": Region(
        "NR", "Northern Region", "Delhi", 28.6139, 77.2090,
        states=("Delhi", "Haryana", "Punjab", "Rajasthan", "Uttar Pradesh", "Uttarakhand",
                "Himachal Pradesh", "Jammu and Kashmir", "Ladakh", "Chandigarh"),
    ),
    "WR": Region(
        "WR", "Western Region", "Mumbai", 19.0760, 72.8777,
        states=("Maharashtra", "Gujarat", "Madhya Pradesh", "Chhattisgarh", "Goa",
                "Dadra and Nagar Haveli and Daman and Diu"),
    ),
    "SR": Region(
        "SR", "Southern Region", "Chennai", 13.0827, 80.2707,
        states=("Tamil Nadu", "Karnataka", "Kerala", "Andhra Pradesh", "Telangana", "Puducherry"),
    ),
    "ER": Region(
        "ER", "Eastern Region", "Kolkata", 22.5726, 88.3639,
        states=("West Bengal", "Odisha", "Bihar", "Jharkhand", "Sikkim"),
    ),
    "NER": Region(
        "NER", "North-Eastern Region", "Guwahati", 26.1445, 91.7362,
        states=("Assam", "Meghalaya", "Tripura", "Manipur", "Mizoram", "Nagaland", "Arunachal Pradesh"),
    ),
}

REGION_CODES: tuple[str, ...] = tuple(REGIONS)


def get_region(code: str) -> Region:
    """Look up a region by code (case-insensitive) or raise RegionNotFoundError."""
    region = REGIONS.get((code or "").strip().upper())
    if region is None:
        raise RegionNotFoundError(
            f"Unknown region '{code}'. Valid regions: {', '.join(REGION_CODES)}",
            details={"valid_regions": list(REGION_CODES)},
        )
    return region
