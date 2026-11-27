"""Model loading and inference holder used by the API layer."""
from __future__ import annotations

import threading
from typing import Any

import pandas as pd

from app.services.forecasting import FORECASTER_CLASSES, BaseForecaster, ForecastOutput
from app.services.forecasting.model_registry import ModelRegistry
from app.utils.exceptions import InvalidRequestError, ModelNotReadyError
from app.utils.logging import get_logger

log = get_logger(__name__)


class ModelServer:
    """Keeps the promoted version of every forecaster in memory (thread-safe hot swap)."""

    def __init__(self, registry: ModelRegistry, default_model: str = "xgboost") -> None:
        self.registry = registry
        self.default_model = default_model
        self._models: dict[str, BaseForecaster] = {}
        self._lock = threading.RLock()

    def load_all(self) -> dict[str, str | None]:
        """(Re)load the current version of every known model. Returns {name: version|None}."""
        loaded: dict[str, str | None] = {}
        for name in FORECASTER_CLASSES:
            try:
                model = self.registry.load(name)
            except Exception as exc:  # noqa: BLE001 - one broken artefact must not block the others
                log.exception("model_load_failed", model=name, error=str(exc))
                model = None
            with self._lock:
                if model is not None:
                    self._models[name] = model
                else:
                    self._models.pop(name, None)
            loaded[name] = model.version if model else None
        log.info("models_loaded", models=loaded)
        return loaded

    def resolve_name(self, name: str | None) -> str:
        name = (name or self.default_model).lower()
        if name not in FORECASTER_CLASSES:
            raise InvalidRequestError(
                f"Unknown model '{name}'", details={"available": sorted(FORECASTER_CLASSES)}
            )
        return name

    def get(self, name: str | None = None) -> BaseForecaster:
        resolved = self.resolve_name(name)
        with self._lock:
            model = self._models.get(resolved)
        if model is None:
            raise ModelNotReadyError(
                f"Model '{resolved}' is not loaded. Train it via POST /api/v1/admin/retrain.",
                details={"model": resolved},
            )
        return model

    def predict(
        self, history: pd.DataFrame, future: pd.DataFrame, region_code: str, model_name: str | None = None
    ) -> ForecastOutput:
        return self.get(model_name).predict(history, future, region_code)

    @property
    def is_ready(self) -> bool:
        with self._lock:
            return self.default_model in self._models

    def loaded_models(self) -> dict[str, str]:
        with self._lock:
            return {k: v.version for k, v in self._models.items()}

    def info(self) -> dict[str, Any]:
        models = {}
        for name in FORECASTER_CLASSES:
            current = self.registry.current_version(name)
            versions = self.registry.list_versions(name)
            with self._lock:
                loaded = self._models.get(name)
            models[name] = {
                "loaded": loaded is not None,
                "loaded_version": loaded.version if loaded else None,
                "current": current.to_dict() if current else None,
                "available_versions": [v.label for v in versions],
                "feature_importance_top10": dict(list(getattr(loaded, "feature_importance", {}).items())[:10])
                if loaded is not None
                else {},
            }
        return {"default_model": self.default_model, "ready": self.is_ready, "models": models}
