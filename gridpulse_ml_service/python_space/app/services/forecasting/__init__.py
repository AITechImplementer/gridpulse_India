"""Forecasting strategies. Add a new model by subclassing BaseForecaster and registering it here."""
from app.services.forecasting.arima_model import ArimaForecaster
from app.services.forecasting.base import BaseForecaster, ForecastOutput
from app.services.forecasting.xgboost_model import XGBoostForecaster

FORECASTER_CLASSES: dict[str, type[BaseForecaster]] = {
    XGBoostForecaster.name: XGBoostForecaster,
    ArimaForecaster.name: ArimaForecaster,
}


def create_forecaster(name: str, **kwargs) -> BaseForecaster:
    try:
        return FORECASTER_CLASSES[name](**kwargs)
    except KeyError as exc:
        raise ValueError(f"Unknown forecaster '{name}'. Available: {sorted(FORECASTER_CLASSES)}") from exc


__all__ = [
    "ArimaForecaster",
    "BaseForecaster",
    "FORECASTER_CLASSES",
    "ForecastOutput",
    "XGBoostForecaster",
    "create_forecaster",
]
