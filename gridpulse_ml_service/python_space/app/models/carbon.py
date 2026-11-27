"""CarbonIntensity ORM model: one row per region per 30-minute interval."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import Float, ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, BigIntPK, UTCDateTime
from app.utils.time import utcnow


class CarbonIntensity(Base):
    __tablename__ = "carbon_intensity"
    __table_args__ = (
        UniqueConstraint("region_code", "timestamp", name="uq_carbon_intensity_region_ts"),
        Index("ix_carbon_intensity_region_ts", "region_code", "timestamp"),
    )

    id: Mapped[int] = mapped_column(BigIntPK, primary_key=True, autoincrement=True)
    region_code: Mapped[str] = mapped_column(ForeignKey("grid_regions.code", ondelete="CASCADE"), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(UTCDateTime, nullable=False)
    intensity: Mapped[float] = mapped_column(Float, nullable=False)  # gCO2eq/kWh

    # Generation mix (MW)
    coal_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    gas_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    oil_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    nuclear_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    hydro_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    solar_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    wind_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    biomass_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    other_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    imports_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    total_mw: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    renewable_share: Mapped[float | None] = mapped_column(Float, nullable=True)

    # Weather covariates
    temperature: Mapped[float | None] = mapped_column(Float, nullable=True)
    wind_speed: Mapped[float | None] = mapped_column(Float, nullable=True)
    radiation: Mapped[float | None] = mapped_column(Float, nullable=True)
    cloud_cover: Mapped[float | None] = mapped_column(Float, nullable=True)

    source: Mapped[str] = mapped_column(String(16), default="grid_india", nullable=False)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, nullable=False)

    def __repr__(self) -> str:
        return f"<CarbonIntensity {self.region_code} {self.timestamp:%Y-%m-%d %H:%M} {self.intensity:.0f}>"
