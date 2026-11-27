"""Glue between the forecast service and the pure scheduling optimiser."""
from __future__ import annotations

from dataclasses import asdict
from datetime import datetime
from typing import Any

from app.ingestion.regions import get_region
from app.schemas.schedule import ScheduleRequest
from app.services.forecast_service import ForecastService
from app.services.scheduler import ChargingRequest, ForecastSlot, GreedyCarbonOptimizer
from app.utils.logging import get_logger
from app.utils.time import utcnow

log = get_logger(__name__)


class ScheduleService:
    def __init__(self, forecast_service: ForecastService, optimizer: GreedyCarbonOptimizer) -> None:
        self.forecast_service = forecast_service
        self.optimizer = optimizer

    async def optimize(self, req: ScheduleRequest) -> dict[str, Any]:
        region = get_region(req.region_code)
        now = utcnow()
        generated_at: str | None = None
        if req.forecast:
            slots = [ForecastSlot(p.timestamp, p.intensity) for p in req.forecast]
            source = "custom"
        else:
            fc = await self.forecast_service.get_forecast(region.code, model=req.model)
            slots = [ForecastSlot(datetime.fromisoformat(p["timestamp"]), p["intensity"]) for p in fc["points"]]
            source = f"{fc['model']['name']}:{fc['model']['version']}"
            generated_at = fc["generated_at"]

        request = ChargingRequest(
            current_soc=req.current_soc,
            target_soc=req.target_soc,
            battery_capacity_kwh=req.battery_capacity_kwh,
            max_charge_rate_kw=req.max_charge_rate_kw,
            deadline=req.deadline,
            start_time=req.start_time or now,
            charging_efficiency=req.charging_efficiency,
        )
        result = self.optimizer.optimize(request, slots)
        log.info(
            "schedule_computed",
            region=region.code,
            feasible=result.feasible,
            slots=len(result.slots),
            carbon_saved_kg=result.carbon_saved_kg,
            forecast_source=source,
        )
        data = asdict(result)
        data.pop("issues", None)
        data.update(
            region_code=region.code,
            forecast_source=source,
            forecast_generated_at=generated_at,
            computed_at=now,
        )
        return data
