"""Admin endpoints (X-API-Key protected): retraining, model info, promotion/rollback, ingestion."""
from __future__ import annotations

from datetime import timedelta

from fastapi import APIRouter, Body, Depends, Path
from starlette.concurrency import run_in_threadpool

from app.container import AppContainer
from app.dependencies import get_container, require_api_key
from app.ingestion.regions import REGION_CODES
from app.ml.train import train_models
from app.repositories.carbon_repository import CarbonRepository
from app.schemas.admin import (
    BackfillRequest,
    IngestRequest,
    IngestResponse,
    ModelInfoResponse,
    PromoteResponse,
    RetrainRequest,
    RetrainResponse,
)
from app.schemas.common import ErrorResponse
from app.utils.exceptions import DataUnavailableError
from app.utils.logging import get_logger
from app.utils.time import utcnow

log = get_logger(__name__)

router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_api_key)],
    responses={
        401: {"model": ErrorResponse, "description": "Missing or invalid X-API-Key"},
        503: {"model": ErrorResponse, "description": "Admin API disabled (API_KEY not set)"},
    },
)


async def _invalidate_forecasts(container: AppContainer) -> int:
    total = 0
    for code in REGION_CODES:
        total += await container.cache.invalidate_prefix(container.cache.forecast_prefix(code)) or 0
    return total


@router.post("/retrain", response_model=RetrainResponse, summary="Retrain forecasting models on stored history")
async def retrain(
    body: RetrainRequest = Body(default_factory=RetrainRequest),
    container: AppContainer = Depends(get_container),
) -> dict:
    start = utcnow() - timedelta(days=body.training_window_days)
    async with container.db.session() as session:
        data = await CarbonRepository(session).frame(start=start, real_only=container.settings.prefer_real_data)
    if data.empty:
        raise DataUnavailableError("No historical carbon-intensity data available for training")
    log.info("retrain_requested", models=body.models, rows=len(data), force=body.force_promote)
    report = await run_in_threadpool(
        train_models,
        data.drop(columns=["source"]),
        container.registry,
        tuple(body.models),
        container.settings.target_rmse,
        0.1,
        container.settings.promotion_tolerance,
        body.force_promote,
        True,
    )
    loaded = await run_in_threadpool(container.model_server.load_all)
    invalidated = await _invalidate_forecasts(container)
    return {
        "report": report.to_dict(),
        "loaded_models": {k: v for k, v in loaded.items() if v},
        "cache_entries_invalidated": invalidated,
    }


@router.get("/model-info", response_model=ModelInfoResponse, summary="Registered model versions and metrics")
async def model_info(container: AppContainer = Depends(get_container)) -> dict:
    info = await run_in_threadpool(container.model_server.info)
    return {**info, "target_rmse": container.settings.target_rmse}


@router.post(
    "/models/{model_name}/promote/{version}",
    response_model=PromoteResponse,
    summary="Promote (or roll back to) a specific model version",
)
async def promote_model(
    model_name: str = Path(..., examples=["xgboost"]),
    version: int = Path(..., ge=1, examples=[1]),
    container: AppContainer = Depends(get_container),
) -> dict:
    mv = await run_in_threadpool(container.registry.promote, model_name, version)
    loaded = await run_in_threadpool(container.model_server.load_all)
    await _invalidate_forecasts(container)
    return {
        "model_name": model_name,
        "promoted_version": mv.label,
        "loaded_models": {k: v for k, v in loaded.items() if v},
    }


@router.post(
    "/backfill-cea",
    summary="Load + verify N days of official CEA generation reports (real data)",
    description="Downloads CEA NPP DGR (dgr1/dgr2/dgr17) and gen-re daily reports, runs veracity checks, "
    "profiles each day to 30-minute slots (daily energy conserved) and stores rows with source='cea'. "
    "store=false returns the verification report only.",
)
async def backfill_cea(
    body: BackfillRequest = Body(default_factory=BackfillRequest),
    container: AppContainer = Depends(get_container),
) -> dict:
    from datetime import date as _date

    ingestor = container.cea_ingestor()
    end = _date.fromisoformat(body.end_date) if body.end_date else None
    result = await ingestor.run(ingestor.recent_days(body.days, end), store=body.store, skip_existing=False)
    await _invalidate_forecasts(container)
    if body.retrain and result["rows_stored"]:
        result["retrain"] = (await retrain(RetrainRequest(training_window_days=max(body.days + 7, 7)), container))["report"]
    return result


@router.post(
    "/ingest",
    response_model=IngestResponse,
    summary="Run one ingestion cycle (fetch → parse → store → cache)",
    description="Call from an external scheduler (Cloud Scheduler / scheduled task) every 15–30 minutes.",
)
async def ingest(
    body: IngestRequest = Body(default_factory=IngestRequest),
    container: AppContainer = Depends(get_container),
) -> dict:
    return await container.ingestion_pipeline().run(body.regions)
