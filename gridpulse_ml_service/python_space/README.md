# GridPulse India — ML Service

FastAPI microservice that forecasts grid **carbon intensity** for India's five RLDC regions
(NR, WR, SR, ER, NER) and computes **constraint-aware, lowest-carbon EV charging schedules**.
The NestJS backend of the GridPulse mobile app calls this service.

| Capability | Endpoint |
|---|---|
| 48 h forecast (96 × 30-min points, Redis-cached 30 min) | `GET /api/v1/forecast/{region_code}` · `POST /api/v1/forecast` (`{regionId, windowHours}`) |
| Optimal charging schedule | `POST /api/v1/schedule/optimize` |
| Current intensity + generation mix (cached 5 min) | `GET /api/v1/carbon/current/{region_code}` |
| History (max 7 days) | `GET /api/v1/carbon/history/{region_code}?hours=24` |
| Regions | `GET /api/v1/carbon/regions` |
| Liveness / readiness (DB + cache + model) | `GET /health` · `GET /health/ready` |
| Admin (header `X-API-Key`) | `POST /api/v1/admin/retrain` · `GET /api/v1/admin/model-info` · `POST /api/v1/admin/models/{name}/promote/{version}` · `POST /api/v1/admin/ingest` |

Interactive docs: **`/docs`** (Swagger) and `/redoc`.

---

## Architecture

```
app/
├── main.py               # app factory: lifespan, CORS, request-id/timing middleware, error handlers
├── config.py             # pydantic-settings (env vars / .env)
├── container.py          # composition root (singletons: DB, cache, registry, model server, HTTP client)
├── bootstrap.py          # startup: tables, region seed, mock history, load/train models
├── dependencies.py       # FastAPI DI providers + API-key guard
├── api/                  # routers: forecast, schedule, carbon, health, admin
├── schemas/              # pydantic request/response models
├── models/               # SQLAlchemy ORM: GridRegion, CarbonIntensity, Forecast
├── repositories/         # Repository pattern (all SQL lives here)
├── services/
│   ├── forecasting/      # Strategy pattern: BaseForecaster → XGBoostForecaster | ArimaForecaster; ModelRegistry (MLflow)
│   ├── scheduler/        # GreedyCarbonOptimizer + ScheduleValidator
│   ├── carbon_calculator.py, cache_service.py (Redis → memory fallback), weather_service.py
│   └── forecast_service.py, carbon_service.py, schedule_service.py
├── ingestion/            # regions, fetchers (Grid-India + Open-Meteo), parser, pipeline, synthetic data
├── ml/                   # features, train, evaluate, serve
└── utils/                # structlog logging, exceptions, time helpers
alembic/                  # migrations (0001_initial)
scripts/                  # seed_regions.py, generate_mock_data.py, train_model.py
tests/                    # pytest: scheduler, forecaster, carbon calculator, parser, API
```

**Design principles**
- *Strategy*: every forecaster implements `fit / predict / save / load` from `BaseForecaster`;
  pick with `?model=arima` or `DEFAULT_FORECASTER`. New models only need registering in `FORECASTER_CLASSES`.
- *Repository*: services never write SQL; `RegionRepository`, `CarbonRepository`, `ForecastRepository` do.
- *Dependency injection*: routers receive services via `Depends`; singletons are built once in `AppContainer`.
- *Graceful degradation*: Redis down → in-memory cache; Open-Meteo down → climatology;
  Grid-India down → synthetic estimate (flagged `source=synthetic`); stale data → `freshness.is_stale=true`.

### Forecasting
- Features: lags t-1, t-2, t-6, t-12, t-24, t-48; calendar (hour/dow sin-cos, month, weekend, monsoon);
  weather (temperature, wind, radiation, cloud cover); generation ratios (lag-48 shares); region one-hot.
- XGBoost: one global model, recursive multi-step to 96 steps; 95 % intervals from validation RMSE.
- ARIMA: per-region daily profile + ARIMA(2,0,1) on residuals (baseline).
- Evaluation: chronological 10 % hold-out. On the 30-day mock dataset: **XGBoost RMSE ≈ 9.6 gCO₂/kWh**
  (target ≤ 15), ARIMA ≈ 10.9. A model is promoted only if it meets the target and doesn't regress >10 %.
- Registry: `artifacts/<model>/v<N>/` + `current.json` pointer (rollback = promote an older version);
  runs are also logged to MLflow when `MLFLOW_TRACKING_URI` is set.

### Scheduling algorithm
1. `energy = (target_soc − current_soc)/100 × capacity` (÷ efficiency for grid energy)
2. `slots_needed = ceil(energy / (max_rate × 0.5))`
3. Keep slots between start time and deadline → 4. sort by intensity → 5. take the N lowest
6. Validate (energy met, deadline respected) → 7. infeasible ⇒ `{feasible: false, reason, max_achievable_soc}`
8. Sort chronologically, merge into plug-in windows → 9. carbon saved vs. charging immediately.

---

## Run locally (VSCode)

```bash
cd python_space
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # edit; leave DATABASE_URL/REDIS_URL empty for SQLite + memory cache
uvicorn app.main:app --reload --port 8080
# → http://localhost:8080/docs
```

With no database configured the service creates a SQLite DB, seeds 30 days of realistic mock data
and trains both models on first start (~3 s). VSCode `launch.json` snippet:

```json
{
  "name": "GridPulse ML",
  "type": "debugpy",
  "request": "launch",
  "module": "uvicorn",
  "args": ["app.main:app", "--reload", "--port", "8080"],
  "cwd": "${workspaceFolder}/python_space",
  "envFile": "${workspaceFolder}/python_space/.env"
}
```

### Tests
```bash
pytest                # 54 tests: scheduler, forecaster, carbon calculator, parser, API
```

### Scripts
```bash
python scripts/seed_regions.py
python scripts/generate_mock_data.py --days 30 --out data/mock_carbon.csv --to-db
python scripts/train_model.py                      # from DB
python scripts/train_model.py --csv data/mock_carbon.csv --models xgboost
```

### Migrations
```bash
alembic upgrade head          # uses DATABASE_URL
alembic revision --autogenerate -m "change"
```
Set `DB_AUTO_CREATE=false` in production when schema is managed by Alembic.

---

## Docker

```bash
docker compose up --build      # API :8080 + Postgres :5432 + Redis :6379
curl localhost:8080/health/ready
```

The image is multi-stage (python:3.11-slim), runs as non-root `gridpulse` (uid 10001),
has a `HEALTHCHECK` on `/health`, and listens on `$PORT` (default 8080).

## Deploy to GCP Cloud Run

```bash
PROJECT=your-project; REGION=asia-south1
gcloud artifacts repositories create gridpulse --repository-format=docker --location=$REGION
gcloud builds submit --tag $REGION-docker.pkg.dev/$PROJECT/gridpulse/ml-service:1.0.0 .

echo -n "$(python -c 'import secrets;print(secrets.token_urlsafe(32))')" | gcloud secrets create gridpulse-api-key --data-file=-

gcloud run deploy gridpulse-ml \
  --image $REGION-docker.pkg.dev/$PROJECT/gridpulse/ml-service:1.0.0 \
  --region $REGION --cpu 1 --memory 1Gi --min-instances 1 --concurrency 40 \
  --add-cloudsql-instances $PROJECT:$REGION:gridpulse-db \
  --set-env-vars ENVIRONMENT=production,LOG_FORMAT=json,AUTO_SEED_MOCK_DATA=false \
  --set-env-vars DATABASE_URL="postgresql+asyncpg://USER:PASS@/gridpulse?host=/cloudsql/$PROJECT:$REGION:gridpulse-db" \
  --set-env-vars REDIS_URL=redis://MEMORYSTORE_IP:6379/0 \
  --set-secrets API_KEY=gridpulse-api-key:latest \
  --vpc-connector gridpulse-connector
```

**Ingestion schedule** (no in-process loops — scale-to-zero safe):

```bash
gcloud scheduler jobs create http gridpulse-ingest --location $REGION \
  --schedule "*/15 * * * *" --http-method POST \
  --uri https://<service-url>/api/v1/admin/ingest \
  --headers "X-API-Key=<API_KEY>,Content-Type=application/json" --message-body '{}'
```
A weekly `POST /api/v1/admin/retrain` job can be added the same way.

> Models are trained at startup when none exist. On Cloud Run the container filesystem is ephemeral,
> so either bake a trained `artifacts/` directory into the image, mount a GCS volume at `ML_MODEL_PATH`,
> or use `MLFLOW_TRACKING_URI` for durable model history.

---

## Configuration

All settings are environment variables — see [`.env.example`](.env.example). Key ones:
`DATABASE_URL`, `REDIS_URL`, `API_KEY`, `ML_MODEL_PATH`, `MLFLOW_TRACKING_URI`, `DEFAULT_FORECASTER`,
`FORECAST_CACHE_TTL_SECONDS` (1800), `CURRENT_CACHE_TTL_SECONDS` (300), `STALE_DATA_MINUTES` (90).

## Error format

```json
{"error": {"code": "region_not_found", "message": "Unknown region 'XX'...", "details": {}}}
```
Codes: `region_not_found` 404 · `validation_error` 422 · `unauthorized` 401 · `invalid_request` 422 · `not_configured` 503 ·
`model_not_ready` / `data_unavailable` 503 · `internal_error` 500. Every response carries `X-Request-ID`.

## Data sources
- Grid-India generation: `https://grid-india.in/api/generation/{region_code}`
- Open-Meteo weather (no key): `https://api.open-meteo.com/v1/forecast`
- Emission factors: IPCC AR5 life-cycle medians (coal 820, gas 490, solar 45, wind 11, hydro 24, nuclear 12 gCO₂/kWh).
