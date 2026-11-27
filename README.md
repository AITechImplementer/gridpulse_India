Carbon-aware EV charging for India's power grid. GridPulse forecasts grid carbon intensity for India's five regional load dispatch regions
(NR, WR, SR, ER, NER) and schedules EV charging into the lowest-carbon half-hour slots before the user's deadline.

## Architecture

```
Mobile app  →  NestJS API (BFF)  →  ML service (FastAPI)
(Expo)         (PostgreSQL)         (XGBoost / ARIMA)
```
