"""Generate realistic synthetic carbon-intensity data (default 30 days x 48 slots x 5 regions).

Usage:
  python scripts/generate_mock_data.py --days 30 --out data/mock_carbon.csv
  python scripts/generate_mock_data.py --days 30 --to-db          # insert into DATABASE_URL
"""
from __future__ import annotations

import argparse
import asyncio
from pathlib import Path

import _common  # noqa: F401

from app.config import get_settings
from app.db.session import Database
from app.ingestion.regions import REGION_CODES
from app.ingestion.synthetic import generate_dataset
from app.repositories.carbon_repository import CarbonRepository
from app.repositories.region_repository import RegionRepository


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--days", type=int, default=30, help="Days of history (default 30)")
    p.add_argument("--regions", nargs="*", default=list(REGION_CODES), help="Region codes (default all)")
    p.add_argument("--seed", type=int, default=42, help="Random seed")
    p.add_argument("--out", type=Path, default=None, help="Write CSV to this path")
    p.add_argument("--to-db", action="store_true", help="Insert into the configured database (skips existing slots)")
    return p.parse_args()


async def insert(df) -> int:  # noqa: ANN001
    db = Database(get_settings())
    try:
        await db.create_all()
        async with db.session() as session:
            await RegionRepository(session).ensure_defaults()
        async with db.session() as session:
            return await CarbonRepository(session).bulk_insert(CarbonRepository.frame_to_rows(df, source="mock"))
    finally:
        await db.dispose()


def main() -> None:
    args = parse_args()
    df = generate_dataset(days=args.days, regions=args.regions, seed=args.seed)
    print(f"Generated {len(df):,} rows ({args.days} days x 48 slots x {len(args.regions)} regions)")
    summary = df.groupby("region_code")["intensity"].agg(["min", "mean", "max"]).round(1)
    print(summary.to_string())
    if args.out is None and not args.to_db:
        args.out = Path("data/mock_carbon.csv")
    if args.out is not None:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(args.out, index=False)
        print(f"CSV written to {args.out}")
    if args.to_db:
        n = asyncio.run(insert(df))
        print(f"Inserted {n:,} rows into the database")


if __name__ == "__main__":
    main()
