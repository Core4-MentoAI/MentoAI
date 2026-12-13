# CareerBridge AI Backend

FastAPI backend foundation for student career development. It provides authentication, student profiles, skill claims and evidence records, projects, goals and roadmaps, demo internships, explainable baseline matching, TeamSync foundations, and private document storage. It does not include trained ML models or external AI services.

## Architecture

- `app/api.py`: versioned REST routes and HTTP validation.
- `app/models/entities.py`: SQLAlchemy 2.x domain tables and relationships.
- `app/schemas.py`: Pydantic request validation.
- `app/services.py`: deterministic roadmap and matching logic.
- `app/integrations/ai`: typed provider contracts and simple deterministic provider implementations.
- `app/file_security.py`: upload type, size, content, filename, and path checks.
- `app/database`: SQLAlchemy engine/session. SQLite connections enforce foreign keys.
- `alembic/`: schema migrations. App startup checks database connectivity; it does not create or migrate tables implicitly.

Users have one student profile. Profiles own skill claims, projects, evidence, goals, documents, team memberships, and matching history. Evidence has its own provenance, type, and review status. A document upload creates `DOCUMENT_BACKED` evidence in `PENDING` status; it does not verify proficiency. A project can associate `PROJECT_BACKED` evidence with skills. Match scoring defaults to 1.0 credit for skills associated with non-rejected evidence and 0.5 for self-declared claims without evidence. Mandatory eligibility conditions are evaluated separately and can yield `NOT_ELIGIBLE` or `INSUFFICIENT_INFORMATION` regardless of match score.

## Requirements and setup

Python 3.11 or newer is required. From this `backend` directory in PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` before running the API. `JWT_SECRET_KEY` must be replaced with a long random value outside local development.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `sqlite:///./careerbridge.db` | SQLAlchemy URL. PostgreSQL uses `postgresql+psycopg://user:password@host:5432/database`. |
| `NEON_DATABASE_URL` | unset | Optional Neon runtime URL; takes precedence over `DATABASE_URL` when non-empty. Store only as a secret. Prefer Neon's pooled `-pooler` URL with `sslmode=require`. |
| `MIGRATION_DATABASE_URL` | unset | Optional direct PostgreSQL URL for Alembic. Use the direct non-pooler Neon endpoint with SSL when runtime uses the pooled URL. |
| `ENVIRONMENT` | `development` | One of `development`, `dev`, `local`, `test`, `staging`, `stage`, `production`, or `prod`; staging/production modes enable secret validation. |
| `JWT_SECRET_KEY` | development placeholder | Signing secret. Staging/production requires a non-default secret of at least 32 UTF-8 bytes and 12 distinct characters. |
| `JWT_ALGORITHM` | `HS256` | JWT signing algorithm. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Access token lifetime. |
| `UPLOAD_DIR` | `./uploads` | Private local upload storage root. |
| `MAX_UPLOAD_BYTES` | `10485760` | Maximum upload size (10 MiB). |
| `MATCHING_EVIDENCE_WEIGHT` | `1.0` | Score credit for a non-rejected evidence record. |
| `MATCHING_CLAIM_WEIGHT` | `0.5` | Score credit for a self-declared claim without evidence. |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins. |
| `GEMINI_API_KEY` | unset | Optional backend-only Google AI Studio key; never put this in frontend variables or source control. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model code. |
| `GEMINI_ENABLED` | `false` | Must be explicitly set to `true` to make provider calls. |
| `GEMINI_TIMEOUT_SECONDS` | `15` | Request timeout, maximum 60 seconds. |
| `GEMINI_REQUESTS_PER_HOUR` | `10` | Per-user process-local request limit. |
| `GEMINI_MAX_INPUT_CHARS` | `16000` | Maximum context characters sent per call. |
| `GEMINI_MAX_OUTPUT_TOKENS` | `600` | Maximum generated output tokens. |
| `APP_NAME` | `CareerBridge AI API` | FastAPI title. |
| `API_PREFIX` | `/api/v1` | REST API version prefix. |

Settings are read from process environment and `.env`. Do not commit `.env` or production credentials.

## Database, migrations, and seed

The local SQLite database requires no server. Apply schema changes before starting the app:

```powershell
python -m alembic upgrade head
python -m app.seed
```

For PostgreSQL, set `DATABASE_URL` to a `postgresql://...` or `postgresql+psycopg://...` URL. `NEON_DATABASE_URL` can override it for runtime; `MIGRATION_DATABASE_URL` can select a direct Neon endpoint for Alembic. URLs normalize to psycopg 3. Neon hosts get TLS (`sslmode=require`) if no SSL mode is provided. PostgreSQL pools are bounded to three connections with no overflow, pre-ping, a four-minute recycle interval, and a ten-second connect timeout. Production refuses SQLite. Keep URLs only in secret environment variables.

## Render production setup

The repository root `render.yaml` defines a paid FastAPI web service rooted at this directory and a PostgreSQL 16 database. Render injects the database's internal connection string into `DATABASE_URL`. The service runs `python -m alembic upgrade head` as its pre-deploy command, then starts Uvicorn on `0.0.0.0:$PORT` and uses `/health` for its health check. A generated 256-bit `JWT_SECRET_KEY` is provided by Render. Set `CORS_ORIGINS` to the exact deployed frontend origin when creating the Blueprint.

The service's persistent disk is mounted at `/var/data`; `UPLOAD_DIR=/var/data/uploads` keeps uploaded documents across deploys. Render requires a paid web service for persistent disks and pre-deploy commands. A disk is attached to a single instance, so this local file-storage design must move to object storage before horizontal scaling.

### Optional Gemini integration

The backend uses Google's official `google-genai` Python SDK with the documented `gemini-3.5-flash-lite` model. The feature is disabled by default. To enable it, configure `GEMINI_API_KEY` as a backend secret, retain `GEMINI_ENABLED=false` until the account owner approves the applicable billing and data handling policy, then set `GEMINI_ENABLED=true`. Set `GEMINI_MODEL` only to a model enabled for the configured Google project. No key is needed to use the deterministic baselines. Document text and the minimum profile/opportunity context for a requested explanation are transmitted to Google's API when Gemini is enabled; do not send sensitive documents. Google documents that Free tier content may be used to improve products, while Paid tier content is not used for that purpose; review the current [Gemini API pricing and data terms](https://ai.google.dev/gemini-api/docs/pricing) before enabling. The in-memory per-user limiter resets on process restart and is per instance; use a shared limiter before scaling beyond one instance.

Gemini is only used for requested summaries, career guidance, skill profile summaries, match explanations, and TeamSync explanations. It does not modify matching scores, eligibility, roadmap tasks, skill verification, or opportunity records. Provider quota and availability errors return HTTP 429/503 and are not replaced with fabricated AI responses. With Gemini disabled, supported features return clearly labeled deterministic guidance; document Q&A remains unavailable.

The seed command is repeatable and adds sample skills and a clearly marked sample internship. It only creates the sample student, goal, roadmap, and project evidence when `CAREERBRIDGE_DEMO_USER_PASSWORD` is provided through the process environment; the password must be at least 16 UTF-8 bytes. No fixed demo password is embedded in the source. Seed opportunities are not real job listings.

## Start and verify the API

Exact local startup command, after migration and seed:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```

Health: `http://127.0.0.1:8010/health`; Swagger UI: `http://127.0.0.1:8010/docs`; OpenAPI JSON: `http://127.0.0.1:8010/openapi.json`.

To perform an isolated live HTTP check (starts Uvicorn in a subprocess, migrates a temporary SQLite database, and requests all three endpoints with proxy environment variables disabled):

```powershell
python scripts/verify_runtime.py
```

## LinkedIn historical dataset pipeline

This pipeline accepts the supplied ZIP archive or an extracted directory with the inspected 11-file layout. It reads the raw source without editing or copying it. The cleaned export is written separately to `data/processed/linkedin_opportunities.csv`; raw and processed folders are ignored by Git. The reproducible report is in `data/reports/linkedin_dataset_profile.md` and its JSON companion. Import statistics, including the first successful import and latest repeat run, are written to `data/reports/linkedin_import_stats.json`.

From this `backend` directory, profile the source and then import it:

```powershell
python scripts/profile_linkedin_dataset.py --source "C:\path\to\linkedin-job-postings.zip"
python -m alembic upgrade head
python scripts/import_linkedin_dataset.py --source "C:\path\to\linkedin-job-postings.zip"
python scripts/verify_linkedin_api.py
```

The importer preprocesses to the separate processed CSV, then inserts in transaction-safe batches (default 1,000 rows) into the configured database. Re-running it is idempotent by dataset source and original job ID; existing curated rows are not updated. `--cleaned-output`, `--batch-size`, and `--stats-output` can be supplied to the import script. A dataset directory can be used instead of a ZIP.

Each imported row keeps `source_dataset=linkedin_job_postings_2024`, the original `source_job_id`, source work type and experience label, and `is_historical=true`. Standardized opportunity types are `INTERNSHIP`, `FULL_TIME`, `PART_TIME`, `CONTRACT`, and `OTHER`. Internship classification uses only the dataset's exact `work_type=INTERNSHIP`; an “intern” title or entry-level label never changes the category. Raw work-type values such as temporary or volunteer remain in `source_work_type` while their category is `OTHER`.

For the inspected snapshot, 123,849 postings were present, 122,125 passed the existing opportunity model's required company/description fields and were imported, and 1,724 were excluded for missing company information after the company join or missing descriptions. Of the 983 rows marked as internships by exact work type, 955 were importable. They and all other imported categories are marked historical. The snapshot spans 2023–2024 and does not indicate live vacancies or Indian internship availability. Missing salary, company, application URL, skill, and industry values remain missing; mapped company/job enrichment is included where the source relationships support it.

`GET /api/v1/internships` still returns a JSON array for existing frontend compatibility. It supports `q` (title substring), `work_type`, `location`, repeated `skills` (all requested skills), `experience_level`, `limit` (default 50, max 100), and `offset`. Pagination metadata is in `X-Total-Count`, `X-Limit`, `X-Offset`, and `X-Has-More`; CORS exposes these headers to the configured frontend origin. Each result includes `is_historical`, `source_dataset`, and `source_job_id` so clients can label historical records. For example:

```text
GET /api/v1/internships?q=analyst&work_type=INTERNSHIP&location=New%20York&experience_level=ENTRY_LEVEL&skills=Python&limit=25&offset=0
```

## API groups

TeamSync discovery defaults off for every student. Setting `is_discoverable` through `PUT /students/me` opts in. Recommendations return only a candidate student ID and skill overlap, not email or profile fields. `POST /teams/{id}/members` creates a pending invitation; the invitee can review it at `GET /teams/invitations` and accept it at `POST /teams/invitations/{id}/accept`. Invitation notifications are not sent.

Routes are under `/api/v1`. Authentication: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`. Student: `GET|PUT /students/me`, `GET /students/me/dashboard`. Skills/evidence: `GET /skills`, `GET|POST /students/me/skills`, `GET|POST /students/me/projects`, `POST /evidence/upload`, `GET /students/me/evidence`, `GET /evidence/{id}`. Career: `POST|GET /career/goals`, `POST /career/roadmap/generate?goal_id={uuid}`, `GET /career/roadmap`, `PUT /career/roadmap/tasks/{id}`. Opportunities: `GET /internships`, `GET /internships/{id}`, `POST /matching/analyze/{id}`, `GET /matching/results`. Teams: `POST /teams`, `GET /teams/recommendations?team_id={uuid}`, `POST /teams/{id}/members`. Documents: `POST /documents/upload`, `GET /documents`, `POST /documents/{id}/summarize`, `POST /documents/{id}/ask`.

Registration and login return a bearer token. Protected routes scope profile, evidence, roadmap, document, team, and match operations to the authenticated student. Upload endpoints accept multipart data. Evidence accepts PDF, PNG, JPEG, and UTF-8 TXT with matching extension and content checks. Academic documents accept valid PDF or UTF-8 TXT.

## Tests

```powershell
python -m pytest -q
```

To run the API tests against a dedicated PostgreSQL test database, set `DATABASE_URL` and `CAREERBRIDGE_TEST_DATABASE_URL` to that database and provide the password through `PGPASSWORD`. The API test fixture drops and recreates its schema, so never point `CAREERBRIDGE_TEST_DATABASE_URL` at a database containing data you need to preserve. The default test configuration remains in-memory SQLite.

The suite covers auth success/failure and token validity, protected routes, profile ownership, document privacy, upload type/size/content/path handling, skill/evidence classification, roadmap generation/task ownership, weighted matching, mandatory eligibility, team membership constraints, CSV profiling and cleaning, source joins, dataset import/idempotency, historical category filtering, pagination, SQLite foreign keys/indexes/unique constraints, and a clean Alembic migration.

## Known limitations

- Internship matching and roadmap generation are deterministic baselines, not trained ML. The uploaded-text skill suggester reuses the repository dictionary matcher; it is a pattern match and never verifies proficiency. The separate `ml/job_matching.py` experiment loads `all-MiniLM-L6-v2` eagerly and requires `sentence-transformers`/PyTorch, which are not backend dependencies and are not loaded by the API.
- Document summary is a text excerpt, not generated summarization. Document Q&A explicitly returns that no provider is configured.
- Text uploads return optional `skill_suggestions` with `skill_extraction_method=dictionary_pattern_matching`; students must explicitly add suggestions, which remain self-declared until separately reviewed. Scanned-image OCR, assessments, applications, and verification review workflows are not implemented as API flows.
- PNG/JPEG validation checks signatures and basic file endings; no malware scan or full image decoder is installed. No external object storage, rate limiting, email verification, password reset, or full-text search is configured.
- The API stores extracted document text in the database and uploads on local disk. Deployments need private durable storage, retention controls, and operational backup policies.
