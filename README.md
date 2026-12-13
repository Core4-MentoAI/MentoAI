# CareerBridge AI / MentoAI

CareerBridge AI is a student career development platform with a React frontend, FastAPI backend, and a separate collection of ML/data exploration scripts. Core API functions include account authentication, student profile and skill claims, project/evidence records, deterministic roadmap generation, opportunity filtering and explainable baseline matching, TeamSync invitations, and private document upload with text extraction/excerpts.

The workspace connects those existing APIs to the main frontend routes. Matching and roadmap generation are deterministic baselines, not trained models. Uploads can surface dictionary-matched skill suggestions from extracted PDF/text; these suggestions require student review and are not evidence verification. Gemini explanations and document Q&A are optional and disabled by default. Historical opportunity rows are labelled historical and are not live vacancies.

## Local setup

### Backend (PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Set a unique local JWT secret in .env; keep .env untracked.
python -m alembic upgrade head
python -m app.seed
python -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```

The seed script does not use a committed demo password. To create its optional demo student, set `CAREERBRIDGE_DEMO_USER_PASSWORD` as a process environment variable before running it; it must be at least 16 bytes. Otherwise seeding adds only sample skills and a clearly marked sample opportunity.

Backend health/docs: `http://127.0.0.1:8010/health` and `/docs`.

### Frontend (second terminal)

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
# For local development set VITE_API_BASE_URL=http://127.0.0.1:8010/api/v1 in frontend/.env
npm run dev -- --host 127.0.0.1 --port 5173
```

Vite reads `VITE_API_BASE_URL` at startup/build time. Restart the dev server after changing it. The default API base can be overridden by this variable.

## Test and build

Backend tests use isolated in-memory SQLite by default. From `backend`:

```powershell
$env:DATABASE_URL = "sqlite://"
Remove-Item Env:CAREERBRIDGE_TEST_DATABASE_URL -ErrorAction SilentlyContinue
python -m pytest -q
python scripts/verify_runtime.py
```

The runtime verification migrates a temporary SQLite database and checks health, Swagger, OpenAPI, and local CORS over HTTP. It uses port 8010 by default; set `CAREERBRIDGE_RUNTIME_PORT` to select another free local port.

Frontend production build, from `frontend`:

```powershell
npm ci
npm run build
```

## Render deployment

The repository includes [`render.yaml`](render.yaml), which defines the PostgreSQL database and FastAPI service. Apply it from Render’s New Blueprint flow. This provisions paid compute and a persistent disk for document uploads; review the plan and storage charges in Render before approving the Blueprint.

Backend service:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Pre-deploy command: `python -m alembic upgrade head`
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check: `/health`
- Set `ENVIRONMENT=production`.
- The Blueprint injects Render Postgres's internal `connectionString` into `DATABASE_URL`, generates `JWT_SECRET_KEY`, and mounts persistent storage at `/var/data` for uploads.
- The Blueprint sets backend `CORS_ORIGINS` to `https://core4-mentoai-mentoai.onrender.com`. Do not run seed against production unless intentionally provisioning sample rows.
- Gemini remains disabled (`GEMINI_ENABLED=false`) and does not require an API key.

Static Site:

- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- The Blueprint sets build-time `VITE_API_BASE_URL=https://mentoai-backend-woqg.onrender.com/api/v1`.
- React Router deep links use a Render rewrite from `/*` to `/index.html`; without this, direct loads and refreshes of `/passport`, `/career`, and similar routes show a static-host 404.

The backend normalizes Render's `postgresql://` URL to the installed psycopg 3 SQLAlchemy driver and refuses SQLite in production. Render disks are single-instance; use object storage if uploads must support scaled replicas. Do not commit `.env`, credentials, local databases, backups, caches, or uploaded files.

## ML and known limitations

The `ml/` directory contains research scripts and data assets; several scripts are command-line or interactive and the semantic matcher loads a SentenceTransformer model at import/startup. The backend does not import that model; its `all-MiniLM-L6-v2` dependencies are intentionally not installed in the 512 MB production service. The backend reuses the repository's lightweight dictionary skill extractor on uploaded PDF/text; this is pattern matching, not a learned NLP model. Current opportunity matching is an explainable skill-overlap baseline and career roadmaps are deterministic templates. Academic Assistant supports PDF/text extraction and deterministic excerpts, with optional Gemini summaries and document Q&A when explicitly configured. TeamSync recommendations use exact skill complements and require discoverability opt-in. External live data sources are not required for local APIs and may be unavailable.
