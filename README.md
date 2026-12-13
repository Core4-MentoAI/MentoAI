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

The repository includes [`render.yaml`](render.yaml), which retains the existing Render PostgreSQL database reference and adds unsynchronized secret slots for optional Neon runtime and migration URLs. This Blueprint does not prove which database the deployed service currently uses. Do not change the active database until the Neon project and source-data recovery target are confirmed.

Backend service:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Pre-deploy command: `python -m alembic upgrade head`
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check: `/health`
- Set `ENVIRONMENT=production`.
- The Blueprint keeps Render Postgres's internal `connectionString` in `DATABASE_URL` as a fallback, generates `JWT_SECRET_KEY`, and mounts storage at `/var/data` for uploads. Set `NEON_DATABASE_URL` to the Neon pooled URL and `MIGRATION_DATABASE_URL` to the direct Neon URL in Render's backend environment to switch; never put these values in Git. Leave the existing `JWT_SECRET_KEY` unchanged.
- The Blueprint sets backend `CORS_ORIGINS` to `https://core4-mentoai-mentoai.onrender.com`. Do not run seed against production unless intentionally provisioning sample rows.
- Gemini remains disabled (`GEMINI_ENABLED=false`) and does not require an API key.

Static Site:

- Root directory: `frontend`
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- The Blueprint sets build-time `VITE_API_BASE_URL=https://mentoai-backend-woqg.onrender.com/api/v1`.
- React Router deep links use a Render rewrite from `/*` to `/index.html`; without this, direct loads and refreshes of `/passport`, `/career`, and similar routes show a static-host 404.

The backend normalizes PostgreSQL URLs to psycopg 3, enforces TLS for Neon, bounds connection pools, and refuses SQLite in production. Neon's current Free plan provides 1 GB per project and suspends compute after five idle minutes; it persists database storage across backend redeployments within its plan limits, but is not always-on. Render's free Postgres expires after 30 days. Review [Neon Free plan limits](https://neon.com/docs/introduction/plans) and [Render free-service limitations](https://render.com/docs/free). Do not commit `.env`, credentials, local databases, backups, caches, or uploaded files.

### Importing the LinkedIn historical opportunities dataset

The cleaned CSV is available outside the Git checkout at `C:\Users\as939\OneDrive\Documents\ChatGPT\CareerBridge AI\backend\data\processed\linkedin_opportunities.csv` (122,125 rows; 955 exact-work-type internships; about 665 MB). The local SQLite source is about 885 MB, is not Render's database, and is not committed. Historical rows are marked `is_historical=true` and must never be represented as open vacancies. Neon's Free plan has 1 GB storage, so measure target usage first and import internships only unless a verified size check leaves adequate headroom.

1. The cleaned CSV is already available locally. If regenerating it, preprocess offline so the 512 MB web service does not load the 665 MB source:

   ```powershell
   cd backend
   python -c "from app.datasets.linkedin.preprocess import preprocess_dataset; import json; print(json.dumps(preprocess_dataset(r'C:\path\to\linkedin_dataset.zip', r'C:\path\to\linkedin_opportunities.csv'), indent=2))"
   ```

2. First create or select the Neon project/branch and confirm its database name and storage. In Neon SQL Editor, check `SELECT pg_database_size(current_database());`. A fresh target must be empty before recovering local records. If it already contains user data, stop and reconcile instead of running the copy script. In Render's backend environment set `NEON_DATABASE_URL` to the Neon pooled URL and `MIGRATION_DATABASE_URL` to the direct (non-pooler) URL. Keep `DATABASE_URL` and `JWT_SECRET_KEY` unchanged until Neon migration and login verification succeed. After saving environment variables, manually deploy/restart the backend.

For a one-time local migration/import, use the same two secret URLs at a PowerShell prompt. The following reads both without echoing them and clears the process variables afterward:

   ```powershell
   cd backend
   $securePooledUrl = Read-Host 'Paste the Neon pooled database URL' -AsSecureString
   $pooledPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePooledUrl)
   $secureDirectUrl = Read-Host 'Paste the Neon direct database URL' -AsSecureString
   $directPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureDirectUrl)
   try {
     $env:ENVIRONMENT = 'development'
     $env:NEON_DATABASE_URL = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pooledPointer)
     $env:MIGRATION_DATABASE_URL = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($directPointer)
     python -m alembic upgrade head
     if ($LASTEXITCODE -ne 0) { throw 'Neon migrations failed; no data copy/import was attempted.' }
     python scripts/migrate_sqlite_data_to_postgres.py --source 'C:\Users\as939\OneDrive\Documents\ChatGPT\CareerBridge AI\backend\careerbridge.db' --expected-database '<confirmed-neon-database-name>' --confirm-empty-target
     if ($LASTEXITCODE -ne 0) { throw 'Data recovery was stopped or failed; no dataset import was attempted.' }
     python scripts/import_linkedin_dataset.py --cleaned-input 'C:\Users\as939\OneDrive\Documents\ChatGPT\CareerBridge AI\backend\data\processed\linkedin_opportunities.csv' --work-type INTERNSHIP --batch-size 100 --stats-output "$env:TEMP\neon-internship-import.json"
     if ($LASTEXITCODE -ne 0) { throw 'Dataset import failed; see the command error output.' }
   } finally {
     Remove-Item Env:NEON_DATABASE_URL -ErrorAction SilentlyContinue
     Remove-Item Env:MIGRATION_DATABASE_URL -ErrorAction SilentlyContinue
     Remove-Item Env:ENVIRONMENT -ErrorAction SilentlyContinue
     [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pooledPointer)
     [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($directPointer)
   }
   ```

   This writes only historical internship rows, not entry-level/full-time roles. `ENVIRONMENT=development` here is limited to the one-off CLI process; it does not change Render settings. The importer is additive, batched, and idempotent, and does not run migrations, seed users, or delete rows.

3. The data-copy command intentionally aborts if any application table in Neon already has rows. It copies accounts, related student records, curated opportunities, and historical opportunities referenced by saved application/match rows. The accessible SQLite database contains one user and associated profile/skill/project/evidence/roadmap data; it cannot prove that every account from live Render is present. The separate CSV importer adds historical postings in batches and is idempotent. Verify the report has a nonzero `database_import.imported` on the first run, and `0` imported with matching `skipped_already_imported` on a repeat. Then query `GET /api/v1/internships?work_type=INTERNSHIP&limit=2&offset=0`; imported rows must include `is_historical: true`. This historical flag is not an assertion that a listing is currently open.

Do not substitute a Render Free web-service shell for local database access; Render Free web services have no SSH shell or persistent disk. If external Neon access is unavailable, wait until an approved operator transfer method is available.

```bash
python scripts/import_linkedin_dataset.py \
  --cleaned-input /var/data/import/linkedin_opportunities.csv \
  --batch-size 500 \
  --stats-output /var/data/linkedin-production-import.json
```

The checkout does not currently provide a dataset transfer endpoint or bundle the source data. Do not make the import file public or commit it to the repository.

## ML and known limitations

The `ml/` directory contains research scripts and data assets; several scripts are command-line or interactive and the semantic matcher loads a SentenceTransformer model at import/startup. The backend does not import that model; its `all-MiniLM-L6-v2` dependencies are intentionally not installed in the 512 MB production service. The backend reuses the repository's lightweight dictionary skill extractor on uploaded PDF/text; this is pattern matching, not a learned NLP model. Current opportunity matching is an explainable skill-overlap baseline and career roadmaps are deterministic templates. Academic Assistant supports PDF/text extraction and deterministic excerpts, with optional Gemini summaries and document Q&A when explicitly configured. TeamSync recommendations use exact skill complements and require discoverability opt-in. External live data sources are not required for local APIs and may be unavailable.
