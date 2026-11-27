"""Tests for forecasting strategies, feature engineering and the model registry."""
from __future__ import annotations

import numpy as np
import pandas as pd
import pytest

from app.ml.evaluate import chronological_cutoff, evaluate_one_step, rmse
from app.ml.features import FEATURE_COLUMNS, LAGS, build_features, prepare_series
from app.ml.train import train_models
from app.services.forecasting import FORECASTER_CLASSES, create_forecaster
from app.services.forecasting.base import BaseForecaster
from app.services.forecasting.model_registry import ModelRegistry
from app.utils.exceptions import TrainingError


def _region(data: pd.DataFrame, code: str) -> pd.DataFrame:
    return data[data["region_code"] == code].drop(columns=["region_code"]).set_index("timestamp")


def _future(history: pd.DataFrame, steps: int) -> pd.DataFrame:
    idx = pd.date_range(history.index.max() + pd.Timedelta(minutes=30), periods=steps, freq="30min", name="timestamp")
    return pd.DataFrame(index=idx)  # no weather -> climatology/NaN handling


@pytest.fixture(scope="module")
def fitted(mock_data):
    cutoff = chronological_cutoff(mock_data, 0.1)
    train = mock_data[mock_data["timestamp"] < cutoff]
    return {name: create_forecaster(name).fit(train) for name in ("xgboost", "arima")}, cutoff


def test_mock_data_shape_and_regional_pattern(mock_data) -> None:
    assert len(mock_data) == 21 * 48 * 5
    means = mock_data.groupby("region_code")["intensity"].mean()
    assert means.idxmin() == "SR"
    assert means[["ER", "NER"]].min() > means["SR"]
    hour = mock_data["timestamp"].dt.tz_convert("Asia/Kolkata").dt.hour
    midday = mock_data[hour.between(11, 14)]["intensity"].mean()
    evening = mock_data[hour.between(19, 21)]["intensity"].mean()
    assert midday < evening


def test_features_include_required_groups(mock_data) -> None:
    series = prepare_series(_region(mock_data, "NR"))
    feats = build_features(series, "NR")
    for lag in LAGS:
        assert f"lag_{lag}" in feats.columns
    for col in ("hour_sin", "is_weekend", "is_monsoon", "temperature", "radiation"):
        assert any(c.startswith(col) for c in FEATURE_COLUMNS), col
    # lag_1 at row t equals intensity at row t-1
    assert feats["lag_1"].iloc[100] == pytest.approx(series["intensity"].iloc[99])


def test_strategies_share_interface() -> None:
    for cls in FORECASTER_CLASSES.values():
        assert issubclass(cls, BaseForecaster)
    with pytest.raises(Exception):
        create_forecaster("does-not-exist")


@pytest.mark.parametrize("name", ["xgboost", "arima"])
def test_predict_returns_96_bounded_points(fitted, mock_data, name) -> None:
    models, _ = fitted
    hist = _region(mock_data, "SR")
    out = models[name].predict(hist, _future(hist, 96), "SR")
    assert len(out.values) == 96 == len(out.timestamps)
    assert np.all(np.isfinite(out.values))
    assert np.all(out.lower <= out.values) and np.all(out.values <= out.upper)
    assert out.values.min() > 0 and out.values.max() < 1500


def test_xgboost_meets_rmse_target(fitted, mock_data) -> None:
    models, cutoff = fitted
    metrics = evaluate_one_step(models["xgboost"], mock_data, cutoff)
    assert metrics["rmse"] <= 15.0  # SWR-02


def test_save_and_load_roundtrip(fitted, mock_data, tmp_path) -> None:
    models, _ = fitted
    hist = _region(mock_data, "WR")
    fut = _future(hist, 12)
    for name, model in models.items():
        model.save(tmp_path / name)
        clone = FORECASTER_CLASSES[name].load(tmp_path / name)
        np.testing.assert_allclose(
            model.predict(hist, fut, "WR").values, clone.predict(hist, fut, "WR").values, rtol=1e-5
        )


def test_registry_versioning_and_rollback(mock_data, tmp_path) -> None:
    registry = ModelRegistry(tmp_path / "registry")
    r1 = train_models(mock_data, registry, ("xgboost",), evaluate_multistep=False)
    r2 = train_models(mock_data, registry, ("xgboost",), force_promote=True, evaluate_multistep=False)
    assert r1.results[0].version == "v1" and r2.results[0].version == "v2"
    assert registry.current_version("xgboost").version == 2
    registry.promote("xgboost", 1)  # rollback
    assert registry.current_version("xgboost").version == 1
    assert registry.load("xgboost").version == "v1"


def test_training_requires_enough_history(mock_data, tmp_path) -> None:
    tiny = mock_data.groupby("region_code").head(50)
    with pytest.raises(TrainingError):
        train_models(tiny, ModelRegistry(tmp_path), ("xgboost",))


def test_rmse_helper() -> None:
    assert rmse(np.array([1.0, 2.0]), np.array([1.0, 4.0])) == pytest.approx(np.sqrt(2))
