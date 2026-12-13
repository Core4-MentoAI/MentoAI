# CareerBridge AI / MentoAI

CareerBridge AI is a student career development platform with a React frontend, FastAPI backend, and a separate collection of ML/data exploration scripts. Core API functions include account authentication, student profile and skill claims, project/evidence records, deterministic roadmap generation, opportunity filtering and explainable baseline matching, TeamSync invitations, and private document upload with text extraction/excerpts.

The workspace connects those existing APIs to the main frontend routes. Matching and roadmap generation are deterministic baselines, not trained models. Document Q&A is unavailable until a retrieval or language model provider is configured. Historical opportunity rows are labelled historical and are not live vacancies.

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

Deploy the `backend` directory as a Render Python web service and `frontend` as a Render Static Site. A real public backend URL must be created in Render before the frontend can use it; this repo cannot verify or supply that hosted URL.

Backend service:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Set `ENVIRONMENT=production`.
- Set `DATABASE_URL` to a managed PostgreSQL URL, `JWT_SECRET_KEY` to a unique random value at least 32 bytes long, `CORS_ORIGINS` to the exact deployed frontend origin (for example `https://your-site.onrender.com`), and `UPLOAD_DIR` to a persistent disk mount if uploaded files must survive deploys.
- Run `python -m alembic upgrade head` as a pre-deploy migration command or one-time release command before starting the service. Do not run seed against production unless intentionally provisioning demo rows.

Static Site:

- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Add build environment variable `VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api/v1`.
- Set the frontend URL above in backend `CORS_ORIGINS`, then redeploy the backend and frontend.

PostgreSQL works through SQLAlchemy/psycopg configuration, but the deployment owner must verify the actual provisioned Render database, migrations, and live endpoints. Local upload storage is not durable unless mounted to persistent storage. Do not commit `.env`, credentials, local databases, backups, caches, or uploaded files.

## ML and known limitations

The `ml/` directory contains research scripts and data assets; several scripts are command-line or interactive and the semantic matcher loads a SentenceTransformer model at import/startup. The backend does not import those scripts into request handlers, so model downloads or large model loads do not block API startup. Current opportunity matching is an explainable skill-overlap baseline and career roadmaps are deterministic templates. Academic Assistant supports PDF/text extraction and excerpt display; generated summaries and document Q&A require a configured provider. TeamSync supports teams, recommendations and invitation acceptance; the UI requires a target student ID to invite another student only where the corresponding action is available. External live data sources are not required for local APIs and may be unavailable.
