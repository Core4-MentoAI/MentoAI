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

### Importing the LinkedIn historical opportunities dataset

The importer writes historical rows into the database selected by `DATABASE_URL`. A report in `backend/data/reports/linkedin_import_stats.json` records a prior **local** run (122,125 postings, including 955 classified as internships); it is not evidence that those rows exist in Render PostgreSQL. Historical postings are marked `is_historical=true` and must not be represented as open vacancies. The source archive and cleaned CSV are intentionally not committed. This checkout does not include either file, and `backend/careerbridge.db` is a local database file, not Render's database.

1. Obtain the original LinkedIn dataset ZIP/extracted directory from its approved local source. Generate the cleaned CSV offline so preprocessing does not consume memory on the 512 MB web service:

   ```powershell
   cd backend
   python -c "from app.datasets.linkedin.preprocess import preprocess_dataset; import json; print(json.dumps(preprocess_dataset(r'C:\path\to\linkedin_dataset.zip', r'C:\path\to\linkedin_opportunities.csv'), indent=2))"
   ```

2. In Render, copy the database's **External Database URL** (or use the internal URL from a Render Shell). Do not place it in project files or command history. In a PowerShell session, read it into a temporary environment variable and run the import-only mode against the cleaned CSV:

   ```powershell
   cd backend
   $secureUrl = Read-Host 'Paste the Render PostgreSQL External Database URL' -AsSecureString
   $urlPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureUrl)
   try {
     $env:ENVIRONMENT = 'development'
     $env:DATABASE_URL = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($urlPointer)
     python scripts/import_linkedin_dataset.py --cleaned-input 'C:\path\to\linkedin_opportunities.csv' --batch-size 500 --stats-output "$env:TEMP\linkedin-production-import.json"
     if ($LASTEXITCODE -ne 0) { throw 'Dataset import failed; see the command error output.' }
   } finally {
     Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
     Remove-Item Env:ENVIRONMENT -ErrorAction SilentlyContinue
     [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($urlPointer)
   }
   ```

   This uses the production PostgreSQL target but keeps SQLite/dev defaults out of the import; `ENVIRONMENT=development` is only to avoid requiring the web service's JWT secret in this one-off local CLI process. Confirm the external URL points to the intended Render database before running. The import command does not run migrations, seed users, or delete rows. Existing curated opportunities and all student-owned tables are preserved. Each batch is a transaction and the unique `(source_dataset, source_job_id)` key makes reruns safe after interruption.

3. Verify the resulting report has a nonzero `database_import.imported` on the first run, and `0` imported with matching `skipped_already_imported` on a repeat. Then query the public API, for example `GET /api/v1/internships?work_type=INTERNSHIP&limit=2&offset=0`. The response must include `is_historical: true` for imported rows. The API's historical flag is not an application-status assertion; there is no current listing feed in this integration.

If direct external database access is unavailable, do not substitute the SQLite database or local import report. Stage the cleaned CSV on the backend's persistent disk at `/var/data/import/linkedin_opportunities.csv` through your approved operator transfer method, then run this in the Render Shell for the backend service (its existing production environment supplies the internal PostgreSQL URL and JWT configuration):

```bash
python scripts/import_linkedin_dataset.py \
  --cleaned-input /var/data/import/linkedin_opportunities.csv \
  --batch-size 500 \
  --stats-output /var/data/linkedin-production-import.json
```

The checkout does not currently provide a dataset transfer endpoint or bundle the source data. Do not make the import file public or commit it to the repository.

## ML and known limitations

The `ml/` directory contains research scripts and data assets; several scripts are command-line or interactive and the semantic matcher loads a SentenceTransformer model at import/startup. The backend does not import that model; its `all-MiniLM-L6-v2` dependencies are intentionally not installed in the 512 MB production service. The backend reuses the repository's lightweight dictionary skill extractor on uploaded PDF/text; this is pattern matching, not a learned NLP model. Current opportunity matching is an explainable skill-overlap baseline and career roadmaps are deterministic templates. Academic Assistant supports PDF/text extraction and deterministic excerpts, with optional Gemini summaries and document Q&A when explicitly configured. TeamSync recommendations use exact skill complements and require discoverability opt-in. External live data sources are not required for local APIs and may be unavailable.
