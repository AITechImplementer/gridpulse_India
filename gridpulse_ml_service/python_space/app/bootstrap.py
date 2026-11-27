"""Startup tasks: tables, region seed, synthetic history (dev), model load / first training.

Every step is isolated so a failing dependency (e.g. database down) never stops
the process from starting — ``GET /health/ready`` reports what is missing.
"""
from __future__ import annotations

from datetime import timedelta

import numpy as np
import pandas as pd
from starlette.concurrency import run_in_threadpool

from app.container import AppContainer
from app.ingestion.regions import REGION_CODES
from app.ingestion.synthetic import generate_dataset, generate_region_series
from app.ml.train import train_models
from app.repositories.carbon_repository import CarbonRepository
from app.repositories.region_repository import RegionRepository
from app.utils.logging import get_logger
from app.utils.time import SLOT, floor_to_slot, utcnow

log = get_logger(__name__)
MAX_BACKFILL_DAYS = 60


async def seed_mock_history(container: AppContainer) -> dict:
    """Seed ``mock_data_days`` of synthetic history if empty; otherwise top up gaps to now."""
    settings = container.settings
    async with container.db.session() as session:
        repo = CarbonRepository(session)
        if await repo.count() == 0:
            df = generate_dataset(days=settings.mock_data_days)
            n = await repo.bulk_insert(CarbonRepository.frame_to_rows(df, source="mock"))
            log.info("mock_history_seeded", rows=n, days=settings.mock_data_days)
            return {"seeded_rows": n}

        latest = await repo.latest_timestamps()
        end = floor_to_slot(utcnow())
        added = 0
        for code in REGION_CODES:
            last = latest.get(code)
            if last is None:
                start = end - timedelta(days=settings.mock_data_days) + SLOT
            else:
                start = max(last + SLOT, end - timedelta(days=MAX_BACKFILL_DAYS))
            periods = int((end - start) / SLOT) + 1
            if periods <= 0:
                continue
            seed = int(np.random.default_rng().integers(0, 1_000_000))
            df = generate_region_series(code, start, periods, seed=seed)
            added += await repo.bulk_insert(CarbonRepository.frame_to_rows(df, source="mock"))
        if added:
            log.info("mock_history_topped_up", rows=added)
        return {"topped_up_rows": added}


async def ensure_model(container: AppContainer) -> dict:
    loaded = await run_in_threadpool(container.model_server.load_all)
    if container.model_server.is_ready or not container.settings.auto_train_if_missing:
        return {"loaded": loaded, "trained": False}
    log.info("no_model_found_training", default=container.settings.default_forecaster)
    async with container.db.session() as session:
        data = await CarbonRepository(session).frame(real_only=container.settings.prefer_real_data)
    if data.empty:
        return {"loaded": loaded, "trained": False, "detail": "no data to train on"}
    report = await run_in_threadpool(
        train_models,
        data.drop(columns=["source"]),
        container.registry,
        ("xgboost", "arima"),
        container.settings.target_rmse,
        0.1,
        container.settings.promotion_tolerance,
        False,
        False,
    )
    loaded = await run_in_threadpool(container.model_server.load_all)
    return {
        "loaded": loaded,
        "trained": True,
        "rmse": {r.model_name: r.metrics["rmse"] for r in report.results},
    }


async def bootstrap(container: AppContainer) -> dict:
    settings = container.settings
    summary: dict = {}
    try:
        if settings.db_auto_create:
            await container.db.create_all()
        async with container.db.session() as session:
            summary["regions"] = await RegionRepository(session).ensure_defaults()
    except Exception as exc:  # noqa: BLE001
        log.exception("bootstrap_db_failed", error=str(exc))
        summary["db_error"] = str(exc)

    if settings.cea_enabled and "db_error" not in summary:
        try:
            async with container.db.session() as session:
                empty = await CarbonRepository(session).count() == 0
            if empty:  # first start: load real CEA history instead of synthetic data
                ingestor = container.cea_ingestor()
                res = await ingestor.run(ingestor.recent_days(settings.cea_bootstrap_days))
                summary["cea_bootstrap"] = {k: v for k, v in res.items() if k != "verification"}
        except Exception as exc:  # noqa: BLE001
            log.exception("bootstrap_cea_failed", error=str(exc))
            summary["cea_error"] = str(exc)

    has_data = False
    if "db_error" not in summary:
        async with container.db.session() as session:
            has_data = await CarbonRepository(session).count() > 0
    if settings.auto_seed_mock_data and "db_error" not in summary and not (settings.cea_enabled and has_data):
        try:
            summary["mock_data"] = await seed_mock_history(container)
        except Exception as exc:  # noqa: BLE001
            log.exception("bootstrap_seed_failed", error=str(exc))
            summary["seed_error"] = str(exc)

    try:
        summary["models"] = await ensure_model(container)
    except Exception as exc:  # noqa: BLE001
        log.exception("bootstrap_model_failed", error=str(exc))
        summary["model_error"] = str(exc)

    log.info("bootstrap_complete", **{k: v for k, v in summary.items() if not isinstance(v, pd.DataFrame)})
    return summary
