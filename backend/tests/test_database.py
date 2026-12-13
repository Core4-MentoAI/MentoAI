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
from app.models.entities import Internship, InternshipSkill, Skill, StudentProfile, StudentSkill, User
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


def test_neon_settings_prefer_secret_urls_and_keep_postgres_production_safe():
    strong_secret = "aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY"
    settings = Settings(
        environment="production",
        jwt_secret_key=strong_secret,
        database_url="postgresql://render-user:render-placeholder@render.example.test/careerbridge",
        neon_database_url="postgres://neon-user:neon-placeholder@ep-example-pooler.us-east-1.aws.neon.tech/careerbridge?sslmode=require",
        migration_database_url="postgresql://neon-user:neon-placeholder@ep-example.us-east-1.aws.neon.tech/careerbridge?sslmode=require",
    )
    assert settings.resolved_database_url.startswith("postgresql+psycopg://")
    assert "-pooler." in settings.resolved_database_url
    assert "sslmode=require" in settings.resolved_database_url
    assert "-pooler." not in settings.resolved_migration_database_url
    assert "neon-placeholder" not in repr(settings.neon_database_url)


def test_neon_engine_uses_tls_bounded_pool_and_reconnect_checks():
    from sqlalchemy.engine import make_url
    from app.database.session import _engine_configuration

    raw = "postgresql+psycopg://user:placeholder@ep-example.us-east-1.aws.neon.tech/careerbridge"
    normalized, options = _engine_configuration(raw)
    parsed = make_url(normalized)
    assert parsed.query["sslmode"] == "require"
    assert options["pool_pre_ping"] is True
    assert options["pool_size"] == 3
    assert options["max_overflow"] == 0
    assert options["pool_recycle"] == 240
    assert options["connect_args"]["connect_timeout"] == 10


def test_production_neon_url_can_override_sqlite_fallback():
    production = Settings(
        environment="production",
        jwt_secret_key="aB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY",
        database_url="sqlite:///./stale-local.db",
        neon_database_url="postgresql://user:placeholder@ep-example.neon.tech/careerbridge?sslmode=require",
    )
    assert production.resolved_database_url.startswith("postgresql+psycopg://")


def test_empty_optional_neon_urls_fall_back_to_existing_database_url():
    settings = Settings(database_url="sqlite:///./local.db", neon_database_url="", migration_database_url="")
    assert settings.resolved_database_url == "sqlite:///./local.db"
    assert settings.resolved_migration_database_url == "sqlite:///./local.db"


def test_legacy_sqlite_copy_preserves_accounts_and_only_needed_historical_jobs(tmp_path):
    from app.models.entities import Evidence, MatchResult
    from scripts.migrate_sqlite_data_to_postgres import copy_recoverable_data

    source_path = tmp_path / "legacy.db"
    source_engine = create_engine(f"sqlite:///{source_path.as_posix()}")
    Base.metadata.create_all(source_engine)
    with source_engine.begin() as connection:
        connection.execute(text("CREATE TABLE alembic_version (version_num VARCHAR(32) NOT NULL)"))
        connection.execute(text("INSERT INTO alembic_version(version_num) VALUES ('test-head')"))
    sessions = sessionmaker(bind=source_engine, autoflush=False, expire_on_commit=False)
    with sessions() as db:
        user = User(email="recoverable@example.edu", full_name="Recoverable", password_hash="existing-hash")
        db.add(user); db.flush()
        profile = StudentProfile(user_id=user.id)
        skill = Skill(name="Transfer skill")
        db.add_all([profile, skill]); db.flush()
        jobs = [
            Internship(title="Historical internship", organization="A", description="Internship",
                       source_dataset="linkedin_job_postings_2024", source_job_id="intern-1",
                       opportunity_type="INTERNSHIP", is_historical=True, required_skills=["Transfer skill"]),
            Internship(title="Referenced full time", organization="B", description="Needed by a saved match",
                       source_dataset="linkedin_job_postings_2024", source_job_id="full-1",
                       opportunity_type="FULL_TIME", is_historical=True),
            Internship(title="Unreferenced full time", organization="C", description="Can be reimported later",
                       source_dataset="linkedin_job_postings_2024", source_job_id="full-2",
                       opportunity_type="FULL_TIME", is_historical=True),
            Internship(title="Curated demo", organization="D", description="Keep curated record",
                       is_demo=True, opportunity_type="INTERNSHIP", is_historical=False),
        ]
        db.add_all(jobs); db.flush()
        db.add(StudentSkill(student_id=profile.id, skill_id=skill.id))
        db.add(Evidence(student_id=profile.id, skill_id=skill.id, evidence_type="PROJECT_BACKED",
                        verification_status="PENDING", provenance="test"))
        db.add(InternshipSkill(internship_id=jobs[0].id, skill_id=skill.id))
        db.add(MatchResult(student_id=profile.id, internship_id=jobs[1].id, match_percentage=25,
                           eligibility_status="ELIGIBLE", matching_skills=[], missing_skills=[],
                           evidence_supported_skills=[], unverified_skills=[], explanation="existing",
                           recommended_actions=[]))
        db.commit()
        profile_id = profile.id

    target_engine = create_engine("sqlite://")
    Base.metadata.create_all(target_engine)
    with target_engine.begin() as connection:
        connection.execute(text("CREATE TABLE alembic_version (version_num VARCHAR(32) NOT NULL)"))
        connection.execute(text("INSERT INTO alembic_version(version_num) VALUES ('test-head')"))
    stats = copy_recoverable_data(source_path, target_engine, expected_revision="test-head")
    with sessionmaker(bind=target_engine)() as db:
        assert db.query(User).filter_by(email="recoverable@example.edu").one().password_hash == "existing-hash"
        assert db.query(StudentProfile).filter_by(id=profile_id).count() == 1
        assert db.query(Internship).count() == 2
        assert db.query(Internship).filter_by(source_job_id="full-2").count() == 0
        assert db.query(StudentSkill).count() == 1
        assert db.query(Evidence).count() == 1
        assert db.query(MatchResult).count() == 1
        assert db.query(InternshipSkill).count() == 0
    assert stats["skipped:internships"] == 2
    assert stats["copied_referenced_historical_opportunities"] == 1
    source_engine.dispose(); target_engine.dispose()


def test_legacy_sqlite_copy_refuses_a_nonempty_destination_without_overwriting(tmp_path):
    from scripts.migrate_sqlite_data_to_postgres import copy_recoverable_data

    source_path = tmp_path / "legacy.db"
    source_engine = create_engine(f"sqlite:///{source_path.as_posix()}")
    Base.metadata.create_all(source_engine)
    with source_engine.begin() as connection:
        connection.execute(text("CREATE TABLE alembic_version (version_num VARCHAR(32) NOT NULL)"))
        connection.execute(text("INSERT INTO alembic_version(version_num) VALUES ('test-head')"))
    target_engine = create_engine("sqlite://")
    Base.metadata.create_all(target_engine)
    with target_engine.begin() as connection:
        connection.execute(text("CREATE TABLE alembic_version (version_num VARCHAR(32) NOT NULL)"))
        connection.execute(text("INSERT INTO alembic_version(version_num) VALUES ('test-head')"))
    target_sessions = sessionmaker(bind=target_engine, autoflush=False, expire_on_commit=False)
    with target_sessions() as db:
        db.add(User(id="existing", email="target@example.edu", full_name="Existing", password_hash="hash"))
        db.commit()
    with pytest.raises(RuntimeError, match="is not empty"):
        copy_recoverable_data(source_path, target_engine, expected_revision="test-head")
    assert target_engine.connect().execute(text("SELECT COUNT(*) FROM users")).scalar_one() == 1
    source_engine.dispose(); target_engine.dispose()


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
