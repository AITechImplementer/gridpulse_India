"""Charging-schedule optimisation endpoint (SRS-F-07, SWR-13)."""
from __future__ import annotations

from fastapi import APIRouter, Depends

from app.dependencies import get_schedule_service
from app.schemas.common import ERROR_RESPONSES
from app.schemas.schedule import ScheduleRequest, ScheduleResponse
from app.services.schedule_service import ScheduleService

router = APIRouter(prefix="/schedule", tags=["Schedule"])


@router.post(
    "/optimize",
    response_model=ScheduleResponse,
    responses=ERROR_RESPONSES,
    summary="Compute the lowest-carbon charging schedule before a deadline",
    description=(
        "Greedy constraint-aware optimiser: picks the N lowest-intensity 30-min slots before the deadline "
        "that deliver the required energy. Infeasible requests return `feasible: false` with a reason "
        "(HTTP 200). Supply `forecast` to optimise against your own intensity series."
    ),
)
async def optimize_schedule(
    body: ScheduleRequest, service: ScheduleService = Depends(get_schedule_service)
) -> dict:
    return await service.optimize(body)
