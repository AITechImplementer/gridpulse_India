"""End-to-end API tests (isolated SQLite DB, in-memory cache, models trained at startup)."""
from __future__ import annotations

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.utils.time import IST, utcnow


@pytest.fixture(scope="module")
def client():
    get_settings.cache_clear()
    from app.main import create_app

    with TestClient(create_app()) as c:
        yield c


ADMIN = {"X-API-Key": "test-admin-key"}


def test_health_and_version(client) -> None:
    assert client.get("/health").json()["status"] == "healthy"
    r = client.get("/version.json")
    assert r.status_code == 200 and r.headers["access-control-allow-origin"] == "*"


def test_readiness(client) -> None:
    r = client.get("/health/ready")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["status"] == "ready"
    assert body["checks"]["model"]["ok"] and body["checks"]["database"]["ok"]


def test_forecast_96_points_and_cache(client) -> None:
    r = client.get("/api/v1/forecast/SR")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["count"] == 96 and len(body["points"]) == 96
    assert body["cached"] is False
    assert client.get("/api/v1/forecast/SR").json()["cached"] is True


def test_forecast_post_alias(client) -> None:
    r = client.post("/api/v1/forecast", json={"regionId": "NR", "windowHours": 24})
    assert r.status_code == 200 and r.json()["count"] == 48


def test_unknown_region_404(client) -> None:
    r = client.get("/api/v1/forecast/XX")
    assert r.status_code == 404
    assert r.json()["error"]["code"] == "region_not_found"


def test_carbon_endpoints(client) -> None:
    cur = client.get("/api/v1/carbon/current/ER")
    assert cur.status_code == 200 and cur.json()["intensity"] > 0
    hist = client.get("/api/v1/carbon/history/ER", params={"hours": 12})
    assert hist.status_code == 200 and len(hist.json()["points"]) >= 20
    regions = client.get("/api/v1/carbon/regions").json()
    assert regions["count"] == 5


def test_schedule_feasible_and_infeasible(client) -> None:
    deadline = (utcnow() + timedelta(hours=20)).astimezone(IST).replace(tzinfo=None).isoformat()
    ok = client.post(
        "/api/v1/schedule/optimize",
        json={"region_code": "SR", "current_soc": 20, "target_soc": 80, "battery_capacity_kwh": 40,
              "max_charge_rate_kw": 7.2, "deadline": deadline},
    )
    assert ok.status_code == 200, ok.text
    body = ok.json()
    assert body["feasible"] is True and body["slots_needed"] == 7 and len(body["slots"]) == 7
    assert body["carbon_saved_kg"] >= 0

    soon = (utcnow() + timedelta(hours=1)).isoformat()
    bad = client.post(
        "/api/v1/schedule/optimize",
        json={"region_code": "SR", "current_soc": 0, "target_soc": 100, "battery_capacity_kwh": 80,
              "max_charge_rate_kw": 3.3, "deadline": soon},
    )
    assert bad.status_code == 200 and bad.json()["feasible"] is False and bad.json()["reason"]


def test_schedule_validation_error(client) -> None:
    r = client.post("/api/v1/schedule/optimize", json={"region_code": "SR", "current_soc": 90, "target_soc": 10,
                                                       "battery_capacity_kwh": 40, "max_charge_rate_kw": 7,
                                                       "deadline": "2030-01-01T00:00:00"})
    assert r.status_code == 422 and r.json()["error"]["code"] == "validation_error"


def test_admin_requires_key(client) -> None:
    assert client.get("/api/v1/admin/model-info").status_code == 401
    assert client.get("/api/v1/admin/model-info", headers={"X-API-Key": "nope"}).status_code == 401
    r = client.get("/api/v1/admin/model-info", headers=ADMIN)
    assert r.status_code == 200 and r.json()["ready"] is True


def test_admin_retrain_and_ingest(client) -> None:
    r = client.post("/api/v1/admin/retrain", headers=ADMIN, json={"models": ["xgboost"]})
    assert r.status_code == 200, r.text
    res = r.json()["report"]["results"][0]
    assert res["model_name"] == "xgboost" and res["metrics"]["rmse"] <= 15
    ing = client.post("/api/v1/admin/ingest", headers=ADMIN, json={"regions": ["SR"]})
    assert ing.status_code == 200 and ing.json()["results"][0]["region_code"] == "SR"


def test_nestjs_predict_contract(client) -> None:
    r = client.post("/predict", json={"regionCode": "WR", "windowHours": 48})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["regionCode"] == "WR" and body["isMockData"] is False
    assert len(body["forecastPoints"]) == 96
    assert {"timestamp", "intensityGco2Kwh"} <= set(body["forecastPoints"][0])


def test_nestjs_retrain_requires_key(client) -> None:
    assert client.post("/retrain").status_code == 401
