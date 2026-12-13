"""Idempotent, transactional batches from cleaned CSV into the opportunity tables."""
from collections import Counter
import csv
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import uuid

from sqlalchemy import select

from app.database.session import engine
from app.datasets.linkedin import DATASET_SOURCE
from app.datasets.linkedin.preprocess import CLEAN_FIELDS
from app.models.entities import Internship, InternshipSkill, Skill


JSON_COLUMNS = {
    "required_skills": "required_skills_json",
    "industry_names": "industry_names_json",
    "company_industries": "company_industries_json",
    "company_specialities": "company_specialities_json",
    "benefits": "benefits_json",
}
OPTIONAL_TEXT = {
    "location", "source_company_id", "company_url", "company_description", "application_url",
    "job_posting_url", "source_work_type", "experience_level", "source_experience_level",
    "salary_currency", "salary_pay_period", "salary_compensation_type",
}
OPTIONAL_NUMBERS = {"salary_min", "salary_median", "salary_max", "salary_normalized_annual",
                    "company_employee_count", "company_follower_count"}
OPTIONAL_DATES = {"listed_at", "original_listed_at", "expires_at", "closed_at"}


def _date(value: str | None):
    value = (value or "").strip()
    return datetime.fromisoformat(value) if value else None


def _number(value: str | None):
    value = (value or "").strip()
    if not value:
        return None
    number = float(value)
    if not math.isfinite(number):
        raise ValueError("Expected a finite numeric value in the cleaned opportunity CSV")
    return number


def _integer(value: str | None):
    number = _number(value)
    if number is None:
        return None
    if not number.is_integer():
        raise ValueError("Expected an integer count in the cleaned opportunity CSV")
    return int(number)


def _json_list(value: str | None) -> list[str]:
    parsed = json.loads(value or "[]")
    if not isinstance(parsed, list) or any(not isinstance(item, str) for item in parsed):
        raise ValueError("Expected a JSON array of strings in cleaned opportunity file")
    return list(dict.fromkeys(item for item in parsed if item.strip()))


def import_cleaned_dataset(cleaned_csv: str | Path, batch_size: int = 1000, database_engine=engine) -> dict:
    if batch_size < 1 or batch_size > 10000:
        raise ValueError("batch_size must be between 1 and 10000")
    path = Path(cleaned_csv)
    stats: Counter = Counter()
    # First pass gathers the small skill vocabulary before the single DB transaction.
    skill_names: dict[str, str] = {}
    with path.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        if reader.fieldnames != CLEAN_FIELDS:
            raise ValueError("Cleaned opportunity CSV has an unexpected header")
        for row in reader:
            for name in _json_list(row.get("required_skills_json")):
                skill_names.setdefault(name.casefold(), name)

    internship_table = Internship.__table__
    link_table = InternshipSkill.__table__
    skill_table = Skill.__table__
    source_ids_seen: set[str] = set()
    with database_engine.begin() as connection:
        # Reuse the existing canonical skill catalog case-insensitively.
        skill_id_by_name = {name.casefold(): skill_id for skill_id, name in
                            connection.execute(select(skill_table.c.id, skill_table.c.name)).all()}
        new_skills = []
        for normalized, name in skill_names.items():
            if normalized not in skill_id_by_name:
                skill_id = str(uuid.uuid4())
                now = datetime.now(timezone.utc)
                new_skills.append({"id": skill_id, "name": name, "category": "Imported job skill",
                                   "created_at": now, "updated_at": now})
                skill_id_by_name[normalized] = skill_id
        if new_skills:
            connection.execute(skill_table.insert(), new_skills)
            stats["skill_catalog_added"] = len(new_skills)

        existing_source_ids = {value for (value,) in connection.execute(
            select(internship_table.c.source_job_id).where(internship_table.c.source_dataset == DATASET_SOURCE)
        ).all() if value}
        existing_links = {(opportunity_id, skill_id) for opportunity_id, skill_id in
                          connection.execute(select(link_table.c.internship_id, link_table.c.skill_id)).all()}
        # Preserve the existing curated opportunity and make its JSON skills searchable.
        curated_link_rows = []
        curated_rows = connection.execute(select(internship_table.c.id, internship_table.c.required_skills)
                                          .where(internship_table.c.source_job_id.is_(None))).all()
        for opportunity_id, raw_skills in curated_rows:
            names = raw_skills if isinstance(raw_skills, list) else json.loads(raw_skills or "[]")
            for name in names:
                skill_id = skill_id_by_name.get(str(name).casefold())
                if skill_id and (opportunity_id, skill_id) not in existing_links:
                    now = datetime.now(timezone.utc)
                    curated_link_rows.append({"id": str(uuid.uuid4()), "internship_id": opportunity_id,
                                              "skill_id": skill_id, "created_at": now, "updated_at": now})
                    existing_links.add((opportunity_id, skill_id))
        if curated_link_rows:
            connection.execute(link_table.insert(), curated_link_rows)
        stats["curated_skill_links_added"] = len(curated_link_rows)

        opportunities_batch: list[dict] = []
        links_batch: list[dict] = []

        def flush_batch() -> None:
            if opportunities_batch:
                connection.execute(internship_table.insert(), opportunities_batch)
                stats["imported"] += len(opportunities_batch)
                opportunities_batch.clear()
            if links_batch:
                connection.execute(link_table.insert(), links_batch)
                stats["skill_links_added"] += len(links_batch)
                links_batch.clear()

        with path.open("r", encoding="utf-8", newline="") as file:
            reader = csv.DictReader(file)
            for row in reader:
                stats["cleaned_rows"] += 1
                source_id = (row.get("source_job_id") or "").strip()
                if not source_id:
                    stats["skipped_missing_source_id"] += 1
                    continue
                if source_id in source_ids_seen:
                    stats["skipped_duplicate_cleaned_id"] += 1
                    continue
                source_ids_seen.add(source_id)
                if source_id in existing_source_ids:
                    stats["skipped_already_imported"] += 1
                    continue
                title = (row.get("title") or "").strip()
                organization = (row.get("organization") or "").strip()
                description = row.get("description")
                if not title or not organization or not description:
                    stats["skipped_invalid_cleaned_row"] += 1
                    continue
                values = {
                    "id": str(uuid.uuid4()), "source_dataset": DATASET_SOURCE, "source_job_id": source_id,
                    "title": title, "organization": organization, "description": description,
                    "is_demo": False, "is_active": True, "is_historical": True,
                    "opportunity_type": (row.get("opportunity_type") or "OTHER").strip(),
                }
                for name in OPTIONAL_TEXT:
                    values[name] = (row.get(name) or "").strip() or None
                for name in OPTIONAL_NUMBERS:
                    values[name] = _integer(row.get(name)) if name in {"company_employee_count", "company_follower_count"} else _number(row.get(name))
                for name in OPTIONAL_DATES:
                    values[name] = _date(row.get(name))
                skill_ids = []
                for model_name, csv_name in JSON_COLUMNS.items():
                    parsed = _json_list(row.get(csv_name))
                    values[model_name] = parsed
                    if model_name == "required_skills":
                        skill_ids = [skill_id_by_name[name.casefold()] for name in parsed if name.casefold() in skill_id_by_name]
                now = datetime.now(timezone.utc)
                values["created_at"] = now
                values["updated_at"] = now
                opportunity_id = values["id"]
                opportunities_batch.append(values)
                for skill_id in dict.fromkeys(skill_ids):
                    links_batch.append({"id": str(uuid.uuid4()), "internship_id": opportunity_id, "skill_id": skill_id,
                                        "created_at": now, "updated_at": now})
                stats[f"category:{values['opportunity_type']}"] += 1
                if len(opportunities_batch) >= batch_size:
                    flush_batch()
        flush_batch()
    stats["source_dataset"] = DATASET_SOURCE
    stats["batch_size"] = batch_size
    stats["existing_source_rows_before_import"] = len(existing_source_ids)
    stats["unique_cleaned_source_ids"] = len(source_ids_seen)
    stats.setdefault("imported", 0)
    stats.setdefault("skipped_already_imported", 0)
    stats.setdefault("skill_links_added", 0)
    return {key: int(value) if isinstance(value, int) else value for key, value in sorted(stats.items())}
