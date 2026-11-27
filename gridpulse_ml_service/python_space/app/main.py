"""FastAPI application factory for the GridPulse India ML service."""
from __future__ import annotations

import os
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import structlog
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse

load_dotenv()

from app import __version__  # noqa: E402
from app.api import api_router, compat, health  # noqa: E402
from app.bootstrap import bootstrap  # noqa: E402
from app.config import Settings, get_settings  # noqa: E402
from app.container import AppContainer  # noqa: E402
from app.utils.exceptions import GridPulseError  # noqa: E402
from app.utils.logging import configure_logging, get_logger  # noqa: E402

log = get_logger(__name__)
_STATIC_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static")

DESCRIPTION = """
Carbon-intensity forecasting and carbon-aware EV charging schedule optimisation for the
five Indian RLDC grid regions (NR, WR, SR, ER, NER).

* **Forecast** – 48 h / 96 x 30-min carbon-intensity forecasts (XGBoost primary, ARIMA baseline)
* **Schedule** – constraint-aware greedy optimiser for the lowest-carbon charging windows
* **Carbon** – current intensity, generation mix and history
* **Admin** – retraining, model registry / rollback and ingestion (requires `X-API-Key`)
"""


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level, settings.log_format)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        container = await AppContainer.build(settings)
        app.state.container = container
        try:
            container.startup = await bootstrap(container)
        except Exception as exc:  # noqa: BLE001 - never block startup; readiness reports problems
            log.exception("bootstrap_failed", error=str(exc))
        log.info("service_started", version=__version__, environment=settings.environment)
        try:
            yield
        finally:
            await container.close()
            log.info("service_stopped")

    app = FastAPI(
        title="GridPulse India ML Service",
        description=DESCRIPTION,
        version=__version__,
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    app.add_middleware(GZipMiddleware, minimum_size=2048)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID", "X-Process-Time-Ms"],
    )

    @app.middleware("http")
    async def request_context(request: Request, call_next):  # type: ignore[no-untyped-def]
        request_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(request_id=request_id, path=request.url.path, method=request.method)
        start = time.perf_counter()
        try:
            response = await call_next(request)
        except Exception:
            log.exception("unhandled_error")
            response = JSONResponse(
                {"error": {"code": "internal_error", "message": "Internal server error", "details": {}}},
                status_code=500,
            )
        elapsed_ms = round((time.perf_counter() - start) * 1000, 1)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
        if request.url.path not in ("/health", "/version.json"):
            log.info("request_completed", status=response.status_code, duration_ms=elapsed_ms)
        return response

    @app.exception_handler(GridPulseError)
    async def gridpulse_error_handler(_: Request, exc: GridPulseError) -> JSONResponse:
        log.warning("request_failed", error_code=exc.error_code, message=exc.message)
        return JSONResponse(exc.to_dict(), status_code=exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = [
            {"loc": list(e.get("loc", [])), "msg": e.get("msg"), "type": e.get("type")} for e in exc.errors()
        ]
        return JSONResponse(
            {"error": {"code": "validation_error", "message": "Request validation failed", "details": {"errors": errors}}},
            status_code=422,
        )

    app.include_router(health.router)
    app.include_router(api_router)
    app.include_router(compat.router)

    @app.get("/", tags=["Health"], summary="Service info")
    def root() -> dict:
        return {"service": "gridpulse-ml", "version": __version__, "docs": "/docs", "status": "ok"}

    @app.get("/version.json", include_in_schema=False)
    def version():  # type: ignore[no-untyped-def]
        # Required deployment contract: serves static/version.json with CORS enabled.
        path = os.path.join(_STATIC_DIR, "version.json")
        if os.path.exists(path):
            return FileResponse(path, media_type="application/json", headers={"Access-Control-Allow-Origin": "*"})
        return JSONResponse({}, status_code=404, headers={"Access-Control-Allow-Origin": "*"})

    return app


app = create_app()
