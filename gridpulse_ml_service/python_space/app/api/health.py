"""Liveness and readiness probes (Cloud Run / Kubernetes compatible)."""
from __future__ import annotations

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app import __version__
from app.container import AppContainer
from app.dependencies import get_container
from app.schemas.admin import ReadinessResponse

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Liveness probe")
async def liveness() -> dict:
    return {"status": "healthy", "version": __version__}


@router.get(
    "/health/ready",
    response_model=ReadinessResponse,
    responses={503: {"model": ReadinessResponse, "description": "A required dependency is unavailable"}},
    summary="Readiness probe: database, cache and forecasting model",
)
async def readiness(container: AppContainer = Depends(get_container)) -> JSONResponse:
    checks: dict[str, dict] = {}
    try:
        await container.db.ping()
        checks["database"] = {"ok": True, "backend": "sqlite" if container.settings.is_sqlite else "postgresql"}
    except Exception as exc:  # noqa: BLE001
        checks["database"] = {"ok": False, "detail": str(exc)[:200]}

    checks["cache"] = await container.cache.health()
    server = container.model_server
    checks["model"] = {
        "ok": server.is_ready,
        "default_model": server.default_model,
        "loaded": server.loaded_models(),
    }

    # Redis outage degrades to the in-process cache; DB or model outage means not ready.
    if checks["database"]["ok"] and checks["model"]["ok"]:
        status = "ready" if checks["cache"].get("ok") else "degraded"
        code = 200
    else:
        status, code = "not_ready", 503
    body = ReadinessResponse(status=status, checks=checks).model_dump()
    return JSONResponse(body, status_code=code)
