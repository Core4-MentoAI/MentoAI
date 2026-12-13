import csv
import io
import json
import zipfile
from datetime import datetime, timezone
import pytest

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.datasets.linkedin.preprocess import CLEAN_FIELDS, preprocess_dataset
from app.datasets.linkedin.profile import profile_dataset, render_markdown
from app.datasets.linkedin.importer import import_cleaned_dataset
from app.database.session import Base
from app.models.entities import Internship, InternshipSkill, Skill
from tests.test_api import setup_client, app, TestingSession


POSTING_FIELDS = ["job_id", "company_name", "title", "description", "max_salary", "pay_period", "location",
                  "company_id", "views", "med_salary", "min_salary", "formatted_work_type", "applies",
                  "original_listed_time", "remote_allowed", "job_posting_url", "application_url", "application_type",
                  "expiry", "closed_time", "formatted_experience_level", "skills_desc", "listed_time", "posting_domain",
                  "sponsored", "work_type", "currency", "compensation_type", "normalized_salary", "zip_code", "fips"]


def _rows_to_csv(fieldnames, rows):
    output = io.StringIO(newline="")
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)
    return output.getvalue().encode()


def _fixture_dataset(path):
    internship = {field: "" for field in POSTING_FIELDS}
    internship.update({"job_id": "1", "company_name": "", "title": "  Python   Intern  ",
        "description": "Build data tools.", "location": "New   York, NY", "company_id": "10.0",
        "formatted_work_type": "Internship", "work_type": "INTERNSHIP", "formatted_experience_level": "Internship",
        "listed_time": "1713456099000.0", "original_listed_time": "1713397508000.0", "expiry": "1715989508000.0",
        "job_posting_url": "https://example.test/jobs/1", "application_url": "", "currency": "USD", "pay_period": "",
        "min_salary": "", "med_salary": "", "max_salary": ""})
    full_time = {field: "" for field in POSTING_FIELDS}
    full_time.update({"job_id": "2", "company_name": "Other Co", "title": "Analyst Intern", "description": "Analyze data.",
        "location": "Boston, MA", "work_type": "FULL_TIME", "formatted_work_type": "Full-time",
        "formatted_experience_level": "Entry level", "listed_time": "1713456099000.0", "original_listed_time": "1713397508000.0",
        "job_posting_url": "https://example.test/jobs/2"})
    invalid = {field: "" for field in POSTING_FIELDS}
    invalid.update({"job_id": "3", "title": "Unlinked posting", "description": "Not enough company data.", "work_type": "OTHER"})
    temporary = {field: "" for field in POSTING_FIELDS}
    temporary.update({"job_id": "4", "company_name": "Temporary Co", "title": "Operations Internship",
        "description": "Temporary operations role.", "location": "Chicago, IL", "work_type": "TEMPORARY",
        "formatted_work_type": "Temporary", "formatted_experience_level": "Entry level"})
    files = {
        "postings.csv": (POSTING_FIELDS, [internship, full_time, temporary, invalid, internship]),
        "companies/companies.csv": (["company_id", "name", "description", "company_size", "state", "country", "city", "zip_code", "address", "url"],
            [{"company_id": "10", "name": "Acme Labs", "description": "Company profile", "company_size": "7", "url": "https://acme.test"}]),
        "companies/company_industries.csv": (["company_id", "industry"], [{"company_id": "10", "industry": "Technology"}]),
        "companies/company_specialities.csv": (["company_id", "speciality"], [{"company_id": "10", "speciality": "Data tools"}]),
        "companies/employee_counts.csv": (["company_id", "employee_count", "follower_count", "time_recorded"],
            [{"company_id": "10", "employee_count": "42", "follower_count": "900", "time_recorded": "1712346173"}]),
        "jobs/benefits.csv": (["job_id", "inferred", "type"], [{"job_id": "1", "inferred": "0", "type": "Medical"}]),
        "jobs/job_industries.csv": (["job_id", "industry_id"], [{"job_id": "1", "industry_id": "1"}]),
        "jobs/job_skills.csv": (["job_id", "skill_abr"], [{"job_id": "1", "skill_abr": "PY"}, {"job_id": "2", "skill_abr": "UX"}]),
        "jobs/salaries.csv": (["salary_id", "job_id", "max_salary", "med_salary", "min_salary", "pay_period", "currency", "compensation_type"],
            [{"salary_id": "100", "job_id": "1", "max_salary": "20", "med_salary": "15", "min_salary": "10", "pay_period": "HOURLY", "currency": "USD", "compensation_type": "BASE_SALARY"}]),
        "mappings/industries.csv": (["industry_id", "industry_name"], [{"industry_id": "1", "industry_name": "Technology"}]),
        "mappings/skills.csv": (["skill_abr", "skill_name"], [{"skill_abr": "PY", "skill_name": "Python"}, {"skill_abr": "UX", "skill_name": "User Experience"}]),
    }
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, (fields, rows) in files.items():
            archive.writestr(name, _rows_to_csv(fields, rows))


def test_csv_profile_and_preprocessing_classify_only_verified_work_type(tmp_path):
    source = tmp_path / "linkedin.zip"
    _fixture_dataset(source)
    profile = profile_dataset(source)
    assert profile["files"]["postings.csv"]["rows"] == 5
    assert profile["files"]["postings.csv"]["duplicate_composite_keys"] == 1
    assert profile["internships"]["exact_work_type_count"] == 2
    assert profile["relationships"]["jobs/job_skills.csv.skill_abr->mappings/skills.csv.skill_abr"]["unmatched_reference"] == 0
    assert "Raw values" in render_markdown(profile)
    cleaned = tmp_path / "processed" / "clean.csv"
    stats = preprocess_dataset(source, cleaned)
    assert stats["input_postings"] == 5
    assert stats["cleaned_postings"] == 3
    assert stats["duplicate_postings"] == 1
    assert stats["rejected_missing_company"] == 1
    with cleaned.open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    assert rows[0]["source_job_id"] == "1"
    assert rows[0]["title"] == "Python Intern"
    assert rows[0]["location"] == "New York, NY"
    assert rows[0]["organization"] == "Acme Labs"  # Joined through the inspected company_id.
    assert json.loads(rows[0]["required_skills_json"]) == ["Python"]
    assert json.loads(rows[0]["industry_names_json"]) == ["Technology"]
    assert rows[0]["salary_min"] == "10.0"
    assert rows[0]["opportunity_type"] == "INTERNSHIP"
    assert rows[1]["opportunity_type"] == "FULL_TIME"
    assert rows[1]["title"] == "Analyst Intern"  # Title wording does not override the verified work type.
    assert rows[1]["experience_level"] == "ENTRY_LEVEL"
    assert rows[2]["opportunity_type"] == "OTHER"
    assert rows[2]["source_work_type"] == "TEMPORARY"
    assert all(key in rows[0] for key in CLEAN_FIELDS)


def test_import_is_transactional_idempotent_and_preserves_curated_rows(tmp_path):
    source = tmp_path / "linkedin.zip"
    _fixture_dataset(source)
    cleaned = tmp_path / "clean.csv"
    preprocess_dataset(source, cleaned)
    test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    @event.listens_for(test_engine, "connect")
    def _foreign_keys(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")
    Base.metadata.create_all(test_engine)
    with Session(test_engine) as db:
        demo = Internship(title="Manually curated demo", organization="Demo Org", description="Keep me",
                          required_skills=["Python"], is_demo=True, is_active=True)
        db.add(demo); db.commit(); demo_id = demo.id
    first = import_cleaned_dataset(cleaned, database_engine=test_engine, batch_size=1)
    second = import_cleaned_dataset(cleaned, database_engine=test_engine, batch_size=1)
    assert first["imported"] == 3
    assert first["category:INTERNSHIP"] == 1
    assert first["category:FULL_TIME"] == 1
    assert first["category:OTHER"] == 1
    assert second["imported"] == 0
    assert second["skipped_already_imported"] == 3
    with Session(test_engine) as db:
        demo_after = db.get(Internship, demo_id)
        imported = db.query(Internship).filter_by(source_dataset="linkedin_job_postings_2024").all()
        assert demo_after.title == "Manually curated demo" and demo_after.is_demo
        assert len(imported) == 3
        python_job = next(item for item in imported if item.source_job_id == "1")
        assert python_job.is_historical and not python_job.is_demo
        assert python_job.salary_min == 10
        assert python_job.company_employee_count == 42
        assert python_job.source_company_id == "10"
        assert python_job.required_skills == ["Python"]
        assert python_job.industry_names == ["Technology"]
        assert python_job.benefits == ["Medical"]
        skill_links = db.query(InternshipSkill).filter_by(internship_id=python_job.id).count()
        assert skill_links == 1
        demo_links = db.query(InternshipSkill).filter_by(internship_id=demo_id).count()
        assert demo_links == 1
    test_engine.dispose()


def test_import_rolls_back_all_batches_on_bad_cleaned_record(tmp_path):
    source = tmp_path / "linkedin.zip"
    _fixture_dataset(source)
    cleaned = tmp_path / "clean.csv"
    preprocess_dataset(source, cleaned)
    with cleaned.open(encoding="utf-8", newline="") as file:
        rows = list(csv.DictReader(file))
    rows[1]["salary_min"] = "NaN"
    cleaned.write_text(_rows_to_csv(CLEAN_FIELDS, rows).decode(), encoding="utf-8")
    test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(test_engine)
    with pytest.raises(ValueError):
        import_cleaned_dataset(cleaned, database_engine=test_engine, batch_size=1)
    with Session(test_engine) as db:
        assert db.query(Internship).count() == 0
        assert db.query(Skill).count() == 0
        assert db.query(InternshipSkill).count() == 0
    test_engine.dispose()


def test_import_can_select_historical_internships_only_idempotently(tmp_path):
    source = tmp_path / "linkedin.zip"
    _fixture_dataset(source)
    cleaned = tmp_path / "clean.csv"
    preprocess_dataset(source, cleaned)
    test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    @event.listens_for(test_engine, "connect")
    def _foreign_keys(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")
    Base.metadata.create_all(test_engine)

    first = import_cleaned_dataset(cleaned, database_engine=test_engine, batch_size=1,
                                   opportunity_types={"INTERNSHIP"})
    second = import_cleaned_dataset(cleaned, database_engine=test_engine, batch_size=1,
                                    opportunity_types={"INTERNSHIP"})
    assert first["imported"] == 1
    assert first["skipped_unselected_type"] == 2
    assert first["category:INTERNSHIP"] == 1
    assert second["imported"] == 0
    assert second["skipped_already_imported"] == 1
    with Session(test_engine) as db:
        imported = db.query(Internship).filter_by(source_dataset="linkedin_job_postings_2024").all()
        assert len(imported) == 1
        assert imported[0].opportunity_type == "INTERNSHIP"
        assert imported[0].is_historical is True
        assert db.query(Internship).filter_by(source_job_id="2").count() == 0
    test_engine.dispose()


def test_import_rejects_unknown_opportunity_type_filter(tmp_path):
    with pytest.raises(ValueError, match="supported opportunity categories"):
        import_cleaned_dataset(tmp_path / "does-not-need-to-exist.csv", opportunity_types={"FAKE"})


def test_internship_filters_skill_metadata_and_pagination_headers():
    with setup_client() as client:
        with TestingSession() as db:
            python = Skill(name="Python")
            sql = Skill(name="SQL")
            db.add_all([python, sql]); db.flush()
            records = [
                Internship(title="Python Intern", organization="A", description="Historical A", location="New York",
                    required_skills=["Python"], source_dataset="linkedin_job_postings_2024", source_job_id="101",
                    opportunity_type="INTERNSHIP", experience_level="INTERNSHIP", is_historical=True, is_demo=False,
                    listed_at=datetime(2024, 4, 1, tzinfo=timezone.utc)),
                Internship(title="Data Analyst", organization="B", description="Historical B", location="Boston",
                    required_skills=["Python", "SQL"], source_dataset="linkedin_job_postings_2024", source_job_id="102",
                    opportunity_type="FULL_TIME", experience_level="ENTRY_LEVEL", is_historical=True, is_demo=False,
                    listed_at=datetime(2024, 4, 2, tzinfo=timezone.utc)),
                Internship(title="SQL Contractor", organization="C", description="Historical C", location="New York",
                    required_skills=["SQL"], source_dataset="linkedin_job_postings_2024", source_job_id="103",
                    opportunity_type="CONTRACT", experience_level="ASSOCIATE", is_historical=True, is_demo=False,
                    listed_at=datetime(2024, 4, 3, tzinfo=timezone.utc)),
            ]
            db.add_all(records); db.flush()
            db.add_all([InternshipSkill(internship_id=records[0].id, skill_id=python.id),
                        InternshipSkill(internship_id=records[1].id, skill_id=python.id),
                        InternshipSkill(internship_id=records[1].id, skill_id=sql.id),
                        InternshipSkill(internship_id=records[2].id, skill_id=sql.id)])
            db.commit()
        all_rows = client.get("/api/v1/internships")
        assert all_rows.status_code == 200 and len(all_rows.json()) == 3
        assert all_rows.headers["x-total-count"] == "3"
        assert all(row["is_historical"] for row in all_rows.json())
        assert len(client.get("/api/v1/internships", params={"q": "python"}).json()) == 1
        assert len(client.get("/api/v1/internships", params={"work_type": "full-time"}).json()) == 1
        assert len(client.get("/api/v1/internships", params={"location": "new york"}).json()) == 2
        assert len(client.get("/api/v1/internships", params={"experience_level": "entry-level"}).json()) == 1
        both_skills = client.get("/api/v1/internships", params=[("skills", "Python"), ("skills", "SQL")])
        assert [row["source_job_id"] for row in both_skills.json()] == ["102"]
        page = client.get("/api/v1/internships", params={"limit": 1, "offset": 1})
        assert len(page.json()) == 1
        assert page.headers["x-total-count"] == "3"
        assert page.headers["x-has-more"] == "true"
        cors_page = client.get("/api/v1/internships", headers={"Origin": "http://localhost:5173"}, params={"limit": 1})
        assert "x-total-count" in cors_page.headers["access-control-expose-headers"].lower()
        assert client.get("/api/v1/internships", params={"work_type": "casual"}).status_code == 422
        detail = client.get(f"/api/v1/internships/{records[0].id}").json()
        assert detail["source_job_id"] == "101" and detail["is_historical"] is True
    app.dependency_overrides.clear()
