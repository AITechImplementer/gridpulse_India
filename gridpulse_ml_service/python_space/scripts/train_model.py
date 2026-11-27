"""Train XGBoost / ARIMA forecasters and register them in the model registry.

Usage:
  python scripts/train_model.py                         # train on the database history
  python scripts/train_model.py --csv data/mock_carbon.csv
  python scripts/train_model.py --synthetic-days 30     # train on freshly generated mock data
  python scripts/train_model.py --models xgboost --force-promote
"""
from __future__ import annotations

import argparse
import asyncio
import json
from pathlib import Path

import _common  # noqa: F401
import pandas as pd

from app.config import get_settings
from app.db.session import Database
from app.ingestion.synthetic import generate_dataset
from app.ml.train import train_models
from app.repositories.carbon_repository import CarbonRepository
from app.services.forecasting.model_registry import ModelRegistry


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = p.add_mutually_exclusive_group()
    src.add_argument("--csv", type=Path, help="Training CSV (timestamp, region_code, intensity, fuels, weather)")
    src.add_argument("--synthetic-days", type=int, help="Generate N days of mock data and train on it")
    p.add_argument("--models", nargs="+", default=["xgboost", "arima"], choices=["xgboost", "arima"])
    p.add_argument("--force-promote", action="store_true", help="Promote even if RMSE checks fail")
    p.add_argument("--no-multistep", action="store_true", help="Skip the 48 h multi-step evaluation")
    return p.parse_args()


async def load_from_db() -> pd.DataFrame:
    db = Database(get_settings())
    try:
        async with db.session() as session:
            return await CarbonRepository(session).frame()
    finally:
        await db.dispose()


def main() -> None:
    args = parse_args()
    settings = get_settings()
    if args.csv:
        data = pd.read_csv(args.csv)
        source = str(args.csv)
    elif args.synthetic_days:
        data = generate_dataset(days=args.synthetic_days)
        source = f"synthetic ({args.synthetic_days} days)"
    else:
        data = asyncio.run(load_from_db())
        source = "database"
    data = data.drop(columns=[c for c in ("source",) if c in data.columns])
    print(f"Training on {len(data):,} rows from {source}")

    registry = ModelRegistry(settings.model_dir, settings.mlflow_tracking_uri, settings.mlflow_experiment_name)
    report = train_models(
        data,
        registry,
        tuple(args.models),
        target_rmse=settings.target_rmse,
        promotion_tolerance=settings.promotion_tolerance,
        force_promote=args.force_promote,
        evaluate_multistep=not args.no_multistep,
    )
    print("\n=== Training report ===")
    for r in report.results:
        status = "PASS" if r.meets_target else "FAIL"
        print(
            f"{r.model_name:<8} {r.version:<4} RMSE={r.metrics['rmse']:.2f} (target <= {settings.target_rmse}) "
            f"[{status}]  promoted={r.promoted} ({r.promotion_reason})"
        )
        print(f"         by region: {r.metrics.get('rmse_by_region')}")
        if "multi_step_48h_rmse" in r.metrics:
            print(f"         48h multi-step RMSE: {r.metrics['multi_step_48h_rmse']:.2f}")
    print(f"\nArtifacts: {registry.primary}")
    if settings.log_level.upper() == "DEBUG":
        print(json.dumps(report.to_dict(), indent=2, default=str))


if __name__ == "__main__":
    main()
