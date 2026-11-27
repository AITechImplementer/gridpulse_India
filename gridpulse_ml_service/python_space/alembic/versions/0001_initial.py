"""Initial schema: grid_regions, carbon_intensity, forecasts.

Revision ID: 0001_initial
Revises:
Create Date: 2026-10-30
"""
from __future__ import annotations

import sqlalchemy as sa

from alembic import op

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None

TS = sa.DateTime(timezone=True)
BIGINT_PK = sa.BigInteger().with_variant(sa.Integer(), "sqlite")
FUELS = ["coal", "gas", "oil", "nuclear", "hydro", "solar", "wind", "biomass", "other", "imports"]


def upgrade() -> None:
    op.create_table(
        "grid_regions",
        sa.Column("code", sa.String(8), nullable=False),
        sa.Column("name", sa.String(64), nullable=False),
        sa.Column("city", sa.String(64), nullable=False),
        sa.Column("latitude", sa.Float(), nullable=False),
        sa.Column("longitude", sa.Float(), nullable=False),
        sa.Column("timezone", sa.String(64), nullable=False),
        sa.Column("states", sa.JSON(), nullable=False),
        sa.Column("created_at", TS, nullable=False),
        sa.Column("updated_at", TS, nullable=False),
        sa.PrimaryKeyConstraint("code", name="pk_grid_regions"),
    )

    op.create_table(
        "carbon_intensity",
        sa.Column("id", BIGINT_PK, autoincrement=True, nullable=False),
        sa.Column("region_code", sa.String(8), nullable=False),
        sa.Column("timestamp", TS, nullable=False),
        sa.Column("intensity", sa.Float(), nullable=False),
        *[sa.Column(f"{f}_mw", sa.Float(), nullable=False) for f in FUELS],
        sa.Column("total_mw", sa.Float(), nullable=False),
        sa.Column("renewable_share", sa.Float(), nullable=True),
        sa.Column("temperature", sa.Float(), nullable=True),
        sa.Column("wind_speed", sa.Float(), nullable=True),
        sa.Column("radiation", sa.Float(), nullable=True),
        sa.Column("cloud_cover", sa.Float(), nullable=True),
        sa.Column("source", sa.String(16), nullable=False),
        sa.Column("created_at", TS, nullable=False),
        sa.ForeignKeyConstraint(
            ["region_code"], ["grid_regions.code"],
            name="fk_carbon_intensity_region_code_grid_regions", ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_carbon_intensity"),
        sa.UniqueConstraint("region_code", "timestamp", name="uq_carbon_intensity_region_ts"),
    )
    op.create_index("ix_carbon_intensity_region_ts", "carbon_intensity", ["region_code", "timestamp"])

    op.create_table(
        "forecasts",
        sa.Column("id", BIGINT_PK, autoincrement=True, nullable=False),
        sa.Column("region_code", sa.String(8), nullable=False),
        sa.Column("generated_at", TS, nullable=False),
        sa.Column("target_time", TS, nullable=False),
        sa.Column("horizon_step", sa.Integer(), nullable=False),
        sa.Column("predicted_intensity", sa.Float(), nullable=False),
        sa.Column("lower_bound", sa.Float(), nullable=True),
        sa.Column("upper_bound", sa.Float(), nullable=True),
        sa.Column("model_name", sa.String(32), nullable=False),
        sa.Column("model_version", sa.String(32), nullable=False),
        sa.ForeignKeyConstraint(
            ["region_code"], ["grid_regions.code"],
            name="fk_forecasts_region_code_grid_regions", ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_forecasts"),
    )
    op.create_index("ix_forecasts_region_generated", "forecasts", ["region_code", "generated_at"])
    op.create_index("ix_forecasts_region_target", "forecasts", ["region_code", "target_time"])


def downgrade() -> None:
    op.drop_index("ix_forecasts_region_target", table_name="forecasts")
    op.drop_index("ix_forecasts_region_generated", table_name="forecasts")
    op.drop_table("forecasts")
    op.drop_index("ix_carbon_intensity_region_ts", table_name="carbon_intensity")
    op.drop_table("carbon_intensity")
    op.drop_table("grid_regions")
