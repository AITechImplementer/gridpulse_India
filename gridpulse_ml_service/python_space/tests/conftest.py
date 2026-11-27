"""Shared pytest fixtures. Tests use an isolated SQLite DB, in-memory cache and temp model dir."""
from __future__ import annotations

import os
import tempfile
from pathlib import Path

_TMP = Path(tempfile.mkdtemp(prefix="gridpulse_tests_"))
# Must be set before any `app` import so Settings picks them up.
os.environ.update(
    DATABASE_URL=f"sqlite:///{_TMP / 'test.db'}",
    REDIS_URL="",
    ML_MODEL_PATH=str(_TMP / "models"),
    MLFLOW_TRACKING_URI="",
    API_KEY="test-admin-key",
    WEATHER_LIVE_ENABLED="false",
    GRID_INDIA_ENABLED="false",
    CEA_ENABLED="false",
    LOG_LEVEL="WARNING",
    MOCK_DATA_DAYS="21",
)

import pandas as pd  # noqa: E402
import pytest  # noqa: E402

from app.ingestion.synthetic import generate_dataset  # noqa: E402


@pytest.fixture(scope="session")
def tmp_root() -> Path:
    return _TMP


@pytest.fixture(scope="session")
def mock_data() -> pd.DataFrame:
    """21 days x 48 slots x 5 regions of deterministic synthetic data."""
    end = pd.Timestamp("2026-06-30 23:30", tz="UTC")
    return generate_dataset(days=21, end=end, seed=7)
