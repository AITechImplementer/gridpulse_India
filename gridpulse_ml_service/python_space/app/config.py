"""Application configuration loaded from environment variables (12-factor style).

Every setting can be overridden with an environment variable of the same name
(case-insensitive), e.g. ``DATABASE_URL``, ``REDIS_URL``, ``API_KEY``,
``ML_MODEL_PATH``, ``MLFLOW_TRACKING_URI``. A local ``.env`` file is also read.
"""
from __future__ import annotations

import tempfile
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

#: Root directory of the service (the folder that contains ``app/``).
PROJECT_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Typed, validated service settings."""

    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ------------------------------------------------------------------ app
    app_name: str = "GridPulse India ML Service"
    app_version: str = "1.0.0"
    environment: Literal["development", "test", "staging", "production"] = "development"
    log_level: str = "INFO"
    log_format: Literal["console", "json"] = "console"
    cors_origins: str = Field(default="*", description="Comma-separated list of allowed origins, or '*'")

    # ------------------------------------------------------------- storage
    database_url: str = Field(
        default="",
        description="SQLAlchemy URL. postgres:// and postgresql:// are auto-converted to asyncpg. "
        "Empty => local SQLite file (zero-setup development).",
    )
    sqlite_path: str = Field(default=str(Path(tempfile.gettempdir()) / "gridpulse_dev.db"))
    db_pool_size: int = 5
    db_max_overflow: int = 10
    db_auto_create: bool = Field(default=True, description="Create tables on startup (disable when using Alembic)")

    redis_url: str = Field(default="", description="Redis URL. Empty => in-process memory cache.")
    forecast_cache_ttl_seconds: int = 1800  # SWR-09: 30 minutes
    current_cache_ttl_seconds: int = 300  # SWR-09: 5 minutes
    weather_cache_ttl_seconds: int = 1800

    # ---------------------------------------------------------------- auth
    api_key: SecretStr | None = Field(default=None, description="Key required in the X-API-Key header for admin routes")

    # ------------------------------------------------------------------ ML
    ml_model_path: str = Field(default="artifacts", description="Directory of versioned model artefacts")
    mlflow_tracking_uri: str = Field(default="", description="Optional MLflow tracking server URI")
    mlflow_experiment_name: str = "gridpulse-carbon-forecast"
    default_forecaster: Literal["xgboost", "arima"] = "xgboost"
    target_rmse: float = 15.0  # SWR-02
    promotion_tolerance: float = Field(default=0.10, description="Max relative RMSE regression allowed on retrain")
    forecast_horizon_hours: int = 48
    max_forecast_gap_hours: int = Field(
        default=96, description="Max age of the newest observation before forecasts are refused"
    )
    stale_data_minutes: int = Field(default=90, description="Observations older than this are flagged stale")

    # ------------------------------------------------------------ bootstrap
    auto_seed_mock_data: bool = Field(default=True, description="Seed synthetic history if DB is empty")
    mock_data_days: int = 30
    auto_train_if_missing: bool = Field(default=True, description="Train a model on startup if none exists")

    # ------------------------------------------------------------ ingestion
    grid_india_base_url: str = "https://grid-india.in/api/generation"
    grid_india_enabled: bool = Field(default=False, description="Legacy Grid-India JSON endpoint (no stable public API)")
    cea_enabled: bool = Field(default=True, description="Ingest official CEA daily generation reports (real data)")
    cea_npp_base_url: str = "https://npp.gov.in/public-reports/cea"
    cea_re_base_url: str = "https://gen-re.cea.gov.in/renewables/public/uploads/dailyReport/excel"
    cea_lookback_days: int = Field(default=4, description="Each ingest run back-fills missing CEA days in this window")
    cea_bootstrap_days: int = Field(default=30, description="Days of CEA history loaded on first start (empty DB)")
    prefer_real_data: bool = Field(
        default=True, description="Ignore synthetic/mock rows for forecasting and training once real data exists"
    )
    open_meteo_archive_url: str = "https://archive-api.open-meteo.com/v1/archive"
    open_meteo_base_url: str = "https://api.open-meteo.com/v1/forecast"
    weather_live_enabled: bool = True
    http_timeout_seconds: float = 10.0
    http_max_retries: int = 3
    allow_synthetic_fallback: bool = Field(
        default=True,
        description="Store a clearly-flagged synthetic observation when Grid-India is unreachable",
    )

    @field_validator("log_level")
    @classmethod
    def _upper_level(cls, v: str) -> str:
        return v.upper()

    # ------------------------------------------------------------ helpers
    @property
    def resolved_database_url(self) -> str:
        """Database URL with an async driver; falls back to SQLite."""
        url = (self.database_url or "").strip()
        if not url:
            return f"sqlite+aiosqlite:///{self.sqlite_path}"
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://"):]
        for prefix in ("postgresql+psycopg2://", "postgresql+psycopg://", "postgresql://"):
            if url.startswith(prefix):
                return "postgresql+asyncpg://" + url[len(prefix):]
        if url.startswith("sqlite://") and not url.startswith("sqlite+aiosqlite://"):
            return "sqlite+aiosqlite://" + url[len("sqlite://"):]
        return url

    @property
    def is_sqlite(self) -> bool:
        return self.resolved_database_url.startswith("sqlite")

    @property
    def cors_origin_list(self) -> list[str]:
        items = [o.strip() for o in self.cors_origins.split(",") if o.strip()]
        return items or ["*"]

    @property
    def model_dir(self) -> Path:
        path = Path(self.ml_model_path)
        return path if path.is_absolute() else PROJECT_ROOT / path

    @property
    def forecast_steps(self) -> int:
        return self.forecast_horizon_hours * 2  # 30-minute intervals


@lru_cache
def get_settings() -> Settings:
    """Cached settings singleton (call ``get_settings.cache_clear()`` in tests)."""
    return Settings()
