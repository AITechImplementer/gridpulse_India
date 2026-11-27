"""Training pipeline: split → fit → evaluate → refit on all data → register/promote.

Promotion policy (SWR-02 / SWR-05):
  * the first version of a model is always promoted;
  * XGBoost must meet the target RMSE (default 15 gCO2eq/kWh);
  * a new version must not be worse than the current one by more than
    ``promotion_tolerance`` (default 10 %) — otherwise the current version stays
    live, giving automatic protection against regressions;
  * ``force=True`` bypasses the checks.
"""
from __future__ import annotations

import time
from dataclasses import asdict, dataclass, field
from typing import Any

import pandas as pd

from app.ml.evaluate import chronological_cutoff, evaluate_multi_step, evaluate_one_step
from app.services.forecasting import create_forecaster
from app.services.forecasting.model_registry import ModelRegistry
from app.utils.exceptions import TrainingError
from app.utils.logging import get_logger

log = get_logger(__name__)

MIN_TRAINING_ROWS = 250 #7 * 48  # one week per region at minimum


@dataclass
class ModelTrainingResult:
    model_name: str
    version: str
    promoted: bool
    promotion_reason: str
    metrics: dict[str, Any]
    meets_target: bool
    train_seconds: float


@dataclass
class TrainingReport:
    started_at: str
    rows: int
    regions: list[str]
    data_start: str
    data_end: str
    validation_cutoff: str
    target_rmse: float
    results: list[ModelTrainingResult] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _decide_promotion(
    name: str, rmse: float, current_rmse: float | None, target: float, tolerance: float, force: bool
) -> tuple[bool, str]:
    if force:
        return True, "forced"
    if name == "xgboost" and rmse > target:
        return False, f"validation RMSE {rmse:.2f} exceeds target {target:.2f}"
    if current_rmse is None:
        return True, "first version"
    if rmse > current_rmse * (1 + tolerance):
        return False, f"RMSE {rmse:.2f} regressed vs current {current_rmse:.2f}"
    return True, f"RMSE {rmse:.2f} within tolerance of current {current_rmse:.2f}"


def train_models(
    data: pd.DataFrame,
    registry: ModelRegistry,
    model_names: list[str] | tuple[str, ...] = ("xgboost", "arima"),
    target_rmse: float = 15.0,
    validation_fraction: float = 0.1,
    promotion_tolerance: float = 0.10,
    force_promote: bool = False,
    evaluate_multistep: bool = True,
) -> TrainingReport:
    """Train and register the requested models. Blocking / CPU-bound: run in a thread."""
    required = {"timestamp", "region_code", "intensity"}
    if data.empty or not required.issubset(data.columns):
        raise TrainingError(f"Training data must contain columns {sorted(required)}")
    data = data.copy()
    data["timestamp"] = pd.to_datetime(data["timestamp"], utc=True)
    counts = data.groupby("region_code").size()
    if counts.min() < MIN_TRAINING_ROWS:
        raise TrainingError(
            f"Need at least {MIN_TRAINING_ROWS} rows per region; smallest has {int(counts.min())}",
            details={"rows_per_region": {k: int(v) for k, v in counts.items()}},
        )

    cutoff = chronological_cutoff(data, validation_fraction)
    train = data[data["timestamp"] < cutoff]
    report = TrainingReport(
        started_at=pd.Timestamp.utcnow().isoformat(),
        rows=int(len(data)),
        regions=sorted(data["region_code"].unique().tolist()),
        data_start=data["timestamp"].min().isoformat(),
        data_end=data["timestamp"].max().isoformat(),
        validation_cutoff=cutoff.isoformat(),
        target_rmse=target_rmse,
    )

    for name in model_names:
        t0 = time.perf_counter()
        log.info("training_started", model=name, rows=len(train))
        candidate = create_forecaster(name).fit(train)
        metrics = evaluate_one_step(candidate, data, cutoff)
        candidate.residual_std = metrics["rmse"]
        if evaluate_multistep:
            try:
                ms = evaluate_multi_step(candidate, data, cutoff)
                if ms:
                    metrics["multi_step_48h_rmse"] = ms["rmse"]
                    metrics["multi_step_48h_rmse_by_region"] = ms["rmse_by_region"]
            except Exception as exc:  # noqa: BLE001 - informational metric only
                log.warning("multi_step_eval_failed", model=name, error=str(exc))

        # Refit on 100 % of the data for production, keeping held-out metrics.
        final = create_forecaster(name).fit(data)
        final.residual_std = metrics["rmse"]

        current = registry.current_version(name)
        current_rmse = current.metrics.get("rmse") if current else None
        promote, reason = _decide_promotion(
            name, metrics["rmse"], current_rmse, target_rmse, promotion_tolerance, force_promote
        )
        mv = registry.register(
            final,
            metrics=metrics,
            training={
                "rows": int(len(data)),
                "validation_cutoff": cutoff.isoformat(),
                "data_start": report.data_start,
                "data_end": report.data_end,
            },
            promote=promote,
        )
        elapsed = round(time.perf_counter() - t0, 2)
        report.results.append(
            ModelTrainingResult(
                model_name=name,
                version=mv.label,
                promoted=promote,
                promotion_reason=reason,
                metrics=metrics,
                meets_target=metrics["rmse"] <= target_rmse,
                train_seconds=elapsed,
            )
        )
        log.info("training_finished", model=name, version=mv.label, rmse=metrics["rmse"], promoted=promote,
                 seconds=elapsed)
    return report
