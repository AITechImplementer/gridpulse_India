"""Observed carbon-intensity endpoints."""
from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, Path, Query

from app.dependencies import get_carbon_service
from app.schemas.carbon import CarbonHistoryResponse, CurrentCarbonResponse, RegionsResponse
from app.schemas.common import ERROR_RESPONSES
from app.services.carbon_service import CarbonService

router = APIRouter(prefix="/carbon", tags=["Carbon"])


@router.get(
    "/regions",
    response_model=RegionsResponse,
    summary="List the 5 RLDC grid regions with their latest intensity",
)
async def list_regions(service: CarbonService = Depends(get_carbon_service)) -> dict:
    return await service.regions()


@router.get(
    "/current/{region_code}",
    response_model=CurrentCarbonResponse,
    responses=ERROR_RESPONSES,
    summary="Current carbon intensity and generation mix (cached 5 min)",
)
async def current_intensity(
    region_code: str = Path(..., description="NR | WR | SR | ER | NER", examples=["SR"]),
    service: CarbonService = Depends(get_carbon_service),
) -> dict:
    return await service.current(region_code)


@router.get(
    "/history/{region_code}",
    response_model=CarbonHistoryResponse,
    responses=ERROR_RESPONSES,
    summary="Historical 30-min carbon intensity",
)
async def intensity_history(
    region_code: str = Path(..., description="NR | WR | SR | ER | NER", examples=["SR"]),
    hours: int = Query(24, ge=1, le=168, description="Look-back window in hours (max 7 days)"),
    end: datetime | None = Query(None, description="Window end (default: now). Naive values are IST."),
    service: CarbonService = Depends(get_carbon_service),
) -> dict:
    return await service.history(region_code, hours=hours, end=end)
