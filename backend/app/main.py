from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import router
from app.core.config import settings
from app.database.session import engine

@asynccontextmanager
async def lifespan(_: FastAPI):
    # Schema changes are managed by Alembic, not implicit startup DDL.
    with engine.connect():
        pass
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", description="Evidence-based student career development API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True,
                   allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type"],
                   expose_headers=["X-Total-Count", "X-Limit", "X-Offset", "X-Has-More"])
app.include_router(router, prefix=settings.api_prefix)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "service": "careerbridge-ai"}
