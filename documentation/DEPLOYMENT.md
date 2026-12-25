# Deployment Guide

## Prerequisites

- Python 3.11+ (developed on 3.14)
- Node.js 20+ (developed on 26)
- SQLite is embedded — no separate database server required

## Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

### Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Notes |
|----------|----------|-------|
| `DATABASE_URL` | no | Default `sqlite:///./data/msme_finance.db` |
| `SECRET_KEY` | **yes** | Long random string. JWTs are invalidated if changed. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | no | Default 1440 (24 h) |
| `CORS_ORIGINS` | yes | Comma-separated frontend origins |
| `MAX_UPLOAD_BYTES` | no | Upload cap (default 10 MB; imports also enforce this) |
| `UPLOAD_DIR` | no | Where uploaded statements are stored |
| `MODEL_DIR` | no | Where trained forecast models are stored |

Generate a secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### Database migrations

```bash
alembic upgrade head        # apply migrations
alembic revision --autogenerate -m "change"   # after model edits
```

The app also calls `Base.metadata.create_all` at startup, so a fresh deploy
works without migrations; Alembic is for schema evolution.

### Run

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

For production use a process manager (systemd, NSSM, or a container) and put a
reverse proxy (nginx/Caddy) in front for TLS termination.

## Frontend

```bash
cd frontend
npm ci
npm run build      # outputs dist/
```

Serve `dist/` with any static host (nginx, IIS, S3+CloudFront). Set the API base
URL via `VITE_API_URL` if the API is not on the same origin (see
`src/services/api.js`).

## Production checklist

- [ ] `SECRET_KEY` set to a strong random value (never the dev default)
- [ ] `CORS_ORIGINS` restricted to your real frontend domain(s)
- [ ] HTTPS enforced at the reverse proxy
- [ ] `ACCESS_TOKEN_EXPIRE_MINUTES` reduced if policy requires
- [ ] Back up `data/msme_finance.db`, `uploads/`, `trained_models/`
- [ ] Rate limits: auth endpoints are limited to 10 req/min (5/min forgot-password)
- [ ] Demo account (`demo@abctraders.in`) disabled or password changed
- [ ] SQLite write concurrency: single uvicorn worker recommended; enable WAL
      (already on) and keep `busy_timeout` as configured

## SQLite notes

- WAL mode and `busy_timeout=5000` are enabled for concurrent reads/writes.
- Run **one** uvicorn worker for write-heavy workloads; SQLite does not handle
  many simultaneous writers.
- For larger scale, migrate to PostgreSQL by changing `DATABASE_URL` and
  reviewing Numeric/date handling (schema is portable).

## Demo data

On startup, if no users exist, `app/services/seed.py` creates the demo
business with ~12 months of synthetic transactions (flagged `is_demo=True`).
New businesses start empty.
