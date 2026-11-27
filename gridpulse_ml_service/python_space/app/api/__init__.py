"""HTTP route handlers, grouped by domain."""
from fastapi import APIRouter

from app.api import admin, carbon, forecast, health, schedule

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(forecast.router)
api_router.include_router(schedule.router)
api_router.include_router(carbon.router)
api_router.include_router(admin.router)

__all__ = ["api_router", "health"]
