import os
import subprocess
import sys
from pathlib import Path
import pytest
from sqlalchemy import inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database.session import engine as app_engine
from app.models.entities import Internship, Skill, StudentProfile, StudentSkill, User
from tests.test_api import Base, TestingSession, engine
from app.core.config import Settings
from pydantic import ValidationError


def test_sqlite_foreign_keys_indexes_and_uniqueness():
    Base.metadata.create_all(engine)
    if app_engine.dialect.name == "sqlite":
        with app_engine.connect() as conn:
            assert conn.execute(text("PRAGMA foreign_keys")).scalar_one() == 1
    else:
        assert app_engine.dialect.name == "postgresql"
        assert inspect(app_engine).get_foreign_keys("student_skills")
    if engine.dialect.name == "sqlite":
        with engine.connect() as conn:
            assert conn.execute(text("PRAGMA foreign_keys")).scalar_one() == 1
    else:
        assert engine.dialect.name == "postgresql"
        assert inspect(engine).get_foreign_keys("student_skills")
    with TestingSession() as db:
        user = User(email="constraints@example.edu", full_name="Constraint", password_hash="hashed")
        db.add(user); db.flush()
        profile = StudentProfile(user_id=user.id)
        skill = Skill(name="Unique skill")
        db.add_all([profile, skill]); db.flush()
        db.add(StudentSkill(student_id=profile.id, skill_id=skill.id)); db.commit()
        db.add(StudentSkill(student_id=profile.id, skill_id=skill.id))
        try:
            db.commit()
            assert False, "duplicate student skill should violate a unique constraint"
        except IntegrityError:
            db.rollback()
        db.add(StudentSkill(student_id="missing-profile", skill_id=skill.id))
        try:
            db.commit()
            assert False, "unknown profile should violate a foreign key"
        except IntegrityError:
            db.rollback()
    indexes = inspect(engine).get_indexes("student_skills")
    assert any(index["column_names"] == ["student_id"] for index in indexes)
    assert any(index["column_names"] == ["skill_id"] for index in indexes)


def test_alembic_migrates_a_clean_sqlite_database(tmp_path):
    database_path = tmp_path / "clean_migration.db"
    env = os.environ.copy()
    env["DATABASE_URL"] = f"sqlite:///{database_path.as_posix()}"
    env["JWT_SECRET_KEY"] = "migration-test-key"
    result = subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=Path(__file__).parents[1],
                            env=env, capture_output=True, text=True, timeout=45)
    assert result.returncode == 0, result.stdout + result.stderr
    from sqlalchemy import create_engine
    migrated = create_engine(env["DATABASE_URL"])
    names = set(inspect(migrated).get_table_names())
    assert {"users", "student_profiles", "skills", "skill_evidence", "roadmap_tasks", "internships", "teams", "documents", "team_invitations"} <= names
    profile_columns = {column["name"]: column for column in inspect(migrated).get_columns("student_profiles")}
    assert profile_columns["is_discoverable"]["nullable"] is False
    internship_indexes = {index["name"] for index in inspect(migrated).get_indexes("internships")}
    assert {"ix_internships_title", "ix_internships_location", "ix_internships_source_job_id"} <= internship_indexes
    migrated.dispose()


def test_settings_reject_unsafe_upload_limit_and_equal_match_weights():
    with pytest.raises(ValidationError):
        Settings(max_upload_bytes=0)
    with pytest.raises(ValidationError):
        Settings(matching_evidence_weight=0.5, matching_claim_weight=0.5)


def test_production_settings_reject_default_and_weak_jwt_secrets():
    with pytest.raises(ValidationError):
        Settings(environment="production")
    with pytest.raises(ValidationError):
        Settings(environment="production", jwt_secret_key="weak-secret")
    with pytest.raises(ValidationError):
        Settings(environment="production", jwt_secret_key="replace-with-a-long-random-secret")
    with pytest.raises(ValidationError):
        Settings(environment="prod", jwt_secret_key="x" * 64)
    with pytest.raises(ValidationError):
        Settings(environment="prodution")

    strong_secret = "aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY"
    with pytest.raises(ValidationError, match="Production requires a PostgreSQL DATABASE_URL"):
        Settings(environment="production", jwt_secret_key=strong_secret, database_url="sqlite:///./careerbridge.db")
    production = Settings(environment="production", jwt_secret_key=strong_secret,
                          database_url="postgres://deploy:placeholder@postgres.internal:5432/careerbridge")
    assert production.environment == "production"
    assert production.database_url == "postgresql+psycopg://deploy:placeholder@postgres.internal:5432/careerbridge"


def test_postgresql_sqlalchemy_url_uses_installed_psycopg_driver():
    from sqlalchemy import create_engine

    settings = Settings(database_url="postgresql://user:password@db.internal:5432/careerbridge")
    engine = create_engine(settings.database_url)
    assert engine.dialect.name == "postgresql"
    assert engine.dialect.driver == "psycopg"
    engine.dispose()


def test_application_import_refuses_default_production_jwt_secret():
    env = os.environ.copy()
    env["ENVIRONMENT"] = "production"
    env["JWT_SECRET_KEY"] = "development-only-change-this-secret"
    env["DATABASE_URL"] = "sqlite://"
    result = subprocess.run([sys.executable, "-c", "import app.main"], cwd=Path(__file__).parents[1],
                            env=env, capture_output=True, text=True, timeout=15)
    assert result.returncode != 0
    assert "Production requires a non-default JWT_SECRET_KEY" in result.stderr


def test_demo_seed_does_not_create_a_known_password_by_default(tmp_path, monkeypatch):
    from app import seed as seed_module
    from app.core.security import verify_password

    test_engine = create_engine(f"sqlite:///{(tmp_path / 'seed.db').as_posix()}")
    Base.metadata.create_all(test_engine)
    test_session = sessionmaker(bind=test_engine, autoflush=False, expire_on_commit=False)
    monkeypatch.setattr(seed_module, "SessionLocal", test_session)
    monkeypatch.setattr(seed_module, "init_db", lambda: None)
    monkeypatch.delenv("CAREERBRIDGE_DEMO_USER_PASSWORD", raising=False)
    seed_module.seed()
    with test_session() as db:
        assert db.query(User).filter_by(email="demo.student@careerbridge.local").first() is None
        assert db.query(Internship).filter_by(title="Sample Data Science Internship").first() is not None

    monkeypatch.setenv("CAREERBRIDGE_DEMO_USER_PASSWORD", "isolated-demo-password-123")
    seed_module.seed()
    with test_session() as db:
        demo_user = db.query(User).filter_by(email="demo.student@careerbridge.local").one()
        assert verify_password("isolated-demo-password-123", demo_user.password_hash)
    test_engine.dispose()
