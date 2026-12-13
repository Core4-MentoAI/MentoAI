from functools import lru_cache

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEVELOPMENT_JWT_SECRET = "development-only-change-this-secret"
_INSECURE_JWT_SECRETS = {
    _DEVELOPMENT_JWT_SECRET,
    "replace-with-a-long-random-secret",
}
_SUPPORTED_ENVIRONMENTS = {"development", "dev", "local", "test", "staging", "stage", "production", "prod"}
_SECURE_ENVIRONMENTS = {"staging", "stage", "production", "prod"}


class Settings(BaseSettings):
    app_name: str = "CareerBridge AI API"
    api_prefix: str = "/api/v1"
    environment: str = "development"
    database_url: str = "sqlite:///./careerbridge.db"
    neon_database_url: SecretStr | None = None
    migration_database_url: SecretStr | None = None
    jwt_secret_key: str = _DEVELOPMENT_JWT_SECRET
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(default=60, gt=0)
    upload_dir: str = "./uploads"
    max_upload_bytes: int = Field(default=10 * 1024 * 1024, gt=0)
    matching_evidence_weight: float = Field(default=1.0, gt=0)
    matching_claim_weight: float = Field(default=0.5, ge=0)
    cors_origins: str = "http://localhost:5173"
    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_enabled: bool = False
    gemini_timeout_seconds: float = Field(default=15, gt=0, le=60)
    gemini_requests_per_hour: int = Field(default=10, ge=1, le=100)
    gemini_max_input_chars: int = Field(default=16000, ge=1000, le=50000)
    gemini_max_output_tokens: int = Field(default=600, ge=64, le=2048)
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("database_url", mode="before")
    @classmethod
    def normalize_postgres_driver(cls, value):
        """Render supplies PostgreSQL URLs without SQLAlchemy's psycopg driver suffix."""
        if isinstance(value, str):
            if value.startswith("postgres://"):
                return "postgresql+psycopg://" + value.removeprefix("postgres://")
            if value.startswith("postgresql://"):
                return "postgresql+psycopg://" + value.removeprefix("postgresql://")
        return value

    @field_validator("neon_database_url", "migration_database_url", mode="before")
    @classmethod
    def normalize_optional_postgres_driver(cls, value):
        if isinstance(value, SecretStr):
            value = value.get_secret_value()
        if isinstance(value, str):
            if value.startswith("postgres://"):
                return "postgresql+psycopg://" + value.removeprefix("postgres://")
            if value.startswith("postgresql://"):
                return "postgresql+psycopg://" + value.removeprefix("postgresql://")
        return value

    @model_validator(mode="after")
    def evidence_weight_must_exceed_claim_weight(self):
        if self.matching_claim_weight >= self.matching_evidence_weight:
            raise ValueError("MATCHING_CLAIM_WEIGHT must be lower than MATCHING_EVIDENCE_WEIGHT")
        self.environment = self.environment.strip().lower()
        if self.environment not in _SUPPORTED_ENVIRONMENTS:
            raise ValueError("ENVIRONMENT must be development, test, staging, or production")
        effective_database_url = self.resolved_database_url
        migration_database_url = self.resolved_migration_database_url
        if self.environment in _SECURE_ENVIRONMENTS:
            secret = self.jwt_secret_key
            if secret in _INSECURE_JWT_SECRETS or len(secret.encode("utf-8")) < 32 or len(set(secret)) < 12:
                raise ValueError("Production requires a non-default JWT_SECRET_KEY with at least 32 bytes and 12 distinct characters")
        if self.environment in {"production", "prod"} and effective_database_url.startswith("sqlite"):
            raise ValueError("Production requires a PostgreSQL DATABASE_URL; SQLite is for local development and tests")
        if self.environment in {"production", "prod"} and migration_database_url.startswith("sqlite"):
            raise ValueError("Production migrations require a PostgreSQL database URL")
        return self

    @property
    def resolved_database_url(self) -> str:
        """Use Neon when configured; otherwise retain the existing DATABASE_URL."""
        if self.neon_database_url and self.neon_database_url.get_secret_value().strip():
            return self.neon_database_url.get_secret_value().strip()
        return self.database_url

    @property
    def resolved_migration_database_url(self) -> str:
        """Prefer Neon direct URL for migrations; otherwise use the runtime DB URL."""
        if self.migration_database_url and self.migration_database_url.get_secret_value().strip():
            return self.migration_database_url.get_secret_value().strip()
        return self.resolved_database_url

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
