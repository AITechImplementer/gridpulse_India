"""Versioned model registry (SWR-05) with optional MLflow tracking.

Layout on disk (``ML_MODEL_PATH``)::

    <root>/<model_name>/v<N>/            artefacts + metadata.json
    <root>/<model_name>/current.json     {"version": N}  ← promoted version

If the configured root is read-only (e.g. an immutable container image), new
versions are written to ``$TMPDIR/gridpulse_models`` instead, and that location
takes precedence when resolving the current version.

When ``MLFLOW_TRACKING_URI`` is set, every registered version is also logged as
an MLflow run (params, metrics, artefacts). MLflow failures never break training.
"""
from __future__ import annotations

import json
import shutil
import tempfile
import threading
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from app.services.forecasting import FORECASTER_CLASSES, BaseForecaster
from app.utils.exceptions import InvalidRequestError
from app.utils.logging import get_logger
from app.utils.time import utcnow

log = get_logger(__name__)


@dataclass
class ModelVersion:
    name: str
    version: int
    created_at: str
    path: str
    metrics: dict[str, Any] = field(default_factory=dict)
    params: dict[str, Any] = field(default_factory=dict)
    training: dict[str, Any] = field(default_factory=dict)
    mlflow_run_id: str | None = None

    @property
    def label(self) -> str:
        return f"v{self.version}"

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        data["label"] = self.label
        return data


class ModelRegistry:
    def __init__(self, root: Path, tracking_uri: str = "", experiment_name: str = "gridpulse") -> None:
        self.primary = Path(root)
        self.fallback = Path(tempfile.gettempdir()) / "gridpulse_models"
        self.tracking_uri = tracking_uri
        self.experiment_name = experiment_name
        self._lock = threading.Lock()

    # ------------------------------------------------------------ paths
    def _roots(self) -> list[Path]:
        roots = [self.fallback, self.primary] if self.fallback != self.primary else [self.primary]
        return [r for r in roots if r.exists()]

    def _writable_root(self) -> Path:
        for root in (self.primary, self.fallback):
            try:
                root.mkdir(parents=True, exist_ok=True)
                probe = root / ".write_probe"
                probe.write_text("ok")
                probe.unlink()
                return root
            except OSError:
                log.warning("model_dir_not_writable", path=str(root))
        raise OSError("No writable model directory available")

    # --------------------------------------------------------- queries
    def list_versions(self, name: str) -> list[ModelVersion]:
        found: dict[int, ModelVersion] = {}
        for root in reversed(self._roots()):  # fallback overrides primary on clash
            base = root / name
            if not base.exists():
                continue
            for meta in base.glob("v*/metadata.json"):
                try:
                    data = json.loads(meta.read_text())
                    data["path"] = str(meta.parent)
                    data.pop("label", None)
                    mv = ModelVersion(**data)
                    found[mv.version] = mv
                except (OSError, ValueError, TypeError) as exc:
                    log.warning("bad_model_metadata", path=str(meta), error=str(exc))
        return [found[k] for k in sorted(found)]

    def current_version(self, name: str) -> ModelVersion | None:
        versions = {v.version: v for v in self.list_versions(name)}
        for root in self._roots():
            pointer = root / name / "current.json"
            if pointer.exists():
                try:
                    number = int(json.loads(pointer.read_text())["version"])
                except (OSError, ValueError, KeyError):
                    continue
                if number in versions:
                    return versions[number]
        return None

    # ----------------------------------------------------------- writes
    def register(
        self,
        forecaster: BaseForecaster,
        metrics: dict[str, Any],
        training: dict[str, Any] | None = None,
        promote: bool = True,
    ) -> ModelVersion:
        with self._lock:
            existing = self.list_versions(forecaster.name)
            number = (existing[-1].version + 1) if existing else 1
            root = self._writable_root()
            vdir = root / forecaster.name / f"v{number}"
            if vdir.exists():
                shutil.rmtree(vdir)
            forecaster.save(vdir)
            mv = ModelVersion(
                name=forecaster.name,
                version=number,
                created_at=utcnow().isoformat(),
                path=str(vdir),
                metrics=metrics,
                params=forecaster.params(),
                training=training or {},
            )
            mv.mlflow_run_id = self._log_to_mlflow(mv, vdir)
            (vdir / "metadata.json").write_text(json.dumps(mv.to_dict(), indent=2, default=str))
            if promote:
                self._write_pointer(forecaster.name, number)
            forecaster.version = mv.label
            log.info("model_registered", model=forecaster.name, version=mv.label, promoted=promote, path=str(vdir))
            return mv

    def promote(self, name: str, version: int) -> ModelVersion:
        """Point ``current`` at an existing version (also used for rollback)."""
        versions = {v.version: v for v in self.list_versions(name)}
        if version not in versions:
            raise InvalidRequestError(
                f"Model {name} has no version v{version}", details={"available": sorted(versions)}
            )
        self._write_pointer(name, version)
        log.info("model_promoted", model=name, version=version)
        return versions[version]

    def _write_pointer(self, name: str, version: int) -> None:
        root = self._writable_root()
        (root / name).mkdir(parents=True, exist_ok=True)
        (root / name / "current.json").write_text(json.dumps({"version": version, "updated_at": utcnow().isoformat()}))

    # ----------------------------------------------------------- loading
    def load(self, name: str, version: int | None = None) -> BaseForecaster | None:
        cls = FORECASTER_CLASSES.get(name)
        if cls is None:
            raise InvalidRequestError(f"Unknown model '{name}'")
        mv = self.current_version(name) if version is None else next(
            (v for v in self.list_versions(name) if v.version == version), None
        )
        if mv is None:
            return None
        forecaster = cls.load(Path(mv.path))
        forecaster.version = mv.label
        return forecaster

    # ------------------------------------------------------------ MLflow
    def _log_to_mlflow(self, mv: ModelVersion, vdir: Path) -> str | None:
        if not self.tracking_uri:
            return None
        try:
            import mlflow

            mlflow.set_tracking_uri(self.tracking_uri)
            mlflow.set_experiment(self.experiment_name)
            with mlflow.start_run(run_name=f"{mv.name}-{mv.label}") as run:
                mlflow.set_tags({"model_name": mv.name, "model_version": mv.label, "service": "gridpulse-ml"})
                mlflow.log_params({k: str(v)[:250] for k, v in mv.params.items()})
                mlflow.log_metrics({k: float(v) for k, v in mv.metrics.items() if isinstance(v, (int, float))})
                mlflow.log_artifacts(str(vdir), artifact_path="model")
                return run.info.run_id
        except Exception as exc:  # noqa: BLE001 - tracking must never break training
            log.warning("mlflow_logging_failed", error=str(exc))
            return None
