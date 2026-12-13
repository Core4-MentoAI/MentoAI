"""Memory-bounded, resumable imports from cleaned CSV to opportunity tables."""
from collections import Counter
import csv
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import uuid

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert as postgres_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert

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
        raise ValueError("Expected a JSON array of strings in cleaned opportunity CSV")
    return list(dict.fromkeys(item for item in parsed if item.strip()))


def _insert_ignore(connection, table, rows: list[dict], conflict_columns) -> int:
    """Insert rows with conflict-safe keys on the two supported database engines."""
    if not rows:
        return 0
    dialect = connection.dialect.name
    if dialect == "sqlite":
        statement = sqlite_insert(table).values(rows).on_conflict_do_nothing(index_elements=conflict_columns)
        return max(connection.execute(statement).rowcount or 0, 0)
    if dialect == "postgresql":
        statement = postgres_insert(table).values(rows).on_conflict_do_nothing(index_elements=conflict_columns)
        return max(connection.execute(statement).rowcount or 0, 0)
    raise ValueError(f"Unsupported import database dialect: {dialect}")


def _validate_cleaned_csv(path: Path, opportunity_types: set[str] | None = None) -> tuple[dict[str, str], int, int, int]:
    """Validate selected records before writes and collect their small skill vocabulary."""
    skill_names: dict[str, str] = {}
    seen_source_ids: set[str] = set()
    input_rows = 0
    duplicate_rows = 0
    filtered_rows = 0
    with path.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        if reader.fieldnames != CLEAN_FIELDS:
            raise ValueError("Cleaned opportunity CSV has an unexpected header")
        for row in reader:
            input_rows += 1
            source_id = (row.get("source_job_id") or "").strip()
            if not source_id:
                continue
            if source_id in seen_source_ids:
                duplicate_rows += 1
                continue
            seen_source_ids.add(source_id)
            row_type = (row.get("opportunity_type") or "OTHER").strip().upper()
            if opportunity_types and row_type not in opportunity_types:
                filtered_rows += 1
                continue
            if not (row.get("title") or "").strip() or not (row.get("organization") or "").strip() or not row.get("description"):
                continue
            for name in _json_list(row.get("required_skills_json")):
                skill_names.setdefault(name.casefold(), name)
            for csv_name in JSON_COLUMNS.values():
                _json_list(row.get(csv_name))
            for name in OPTIONAL_NUMBERS:
                _integer(row.get(name)) if name in {"company_employee_count", "company_follower_count"} else _number(row.get(name))
            for name in OPTIONAL_DATES:
                _date(row.get(name))
    return skill_names, input_rows, duplicate_rows, filtered_rows


def _opportunity_values(row: dict, skill_id_by_name: dict[str, str]) -> tuple[dict, list[str]] | None:
    source_id = (row.get("source_job_id") or "").strip()
    title = (row.get("title") or "").strip()
    organization = (row.get("organization") or "").strip()
    description = row.get("description")
    if not source_id or not title or not organization or not description:
        return None

    now = datetime.now(timezone.utc)
    values = {
        "id": str(uuid.uuid4()), "source_dataset": DATASET_SOURCE, "source_job_id": source_id,
        "title": title, "organization": organization, "description": description,
        "is_demo": False, "is_active": True, "is_historical": True,
        "opportunity_type": (row.get("opportunity_type") or "OTHER").strip(),
        "created_at": now, "updated_at": now,
    }
    for name in OPTIONAL_TEXT:
        values[name] = (row.get(name) or "").strip() or None
    for name in OPTIONAL_NUMBERS:
        values[name] = _integer(row.get(name)) if name in {"company_employee_count", "company_follower_count"} else _number(row.get(name))
    for name in OPTIONAL_DATES:
        values[name] = _date(row.get(name))
    required_skills = []
    for model_name, csv_name in JSON_COLUMNS.items():
        parsed = _json_list(row.get(csv_name))
        values[model_name] = parsed
        if model_name == "required_skills":
            required_skills = [name for name in parsed if name.casefold() in skill_id_by_name]
    return values, required_skills


def import_cleaned_dataset(cleaned_csv: str | Path, batch_size: int = 500, database_engine=engine,
                           opportunity_types: set[str] | None = None) -> dict:
    """Import resumable batches; each database batch commits independently.

    Input is fully validated before any writes. A process interruption can therefore
    be resumed by rerunning the same command: source IDs and skill links are unique.
    Memory use is bounded by the requested batch plus the small skill vocabulary.
    """
    if batch_size < 1 or batch_size > 1000:
        raise ValueError("batch_size must be between 1 and 1000")
    if opportunity_types is not None:
        opportunity_types = {value.strip().upper() for value in opportunity_types}
        allowed_types = {"INTERNSHIP", "FULL_TIME", "PART_TIME", "CONTRACT", "OTHER"}
        if not opportunity_types or not opportunity_types <= allowed_types:
            raise ValueError("opportunity_types must contain one or more supported opportunity categories")
    path = Path(cleaned_csv)
    skill_names, cleaned_rows, duplicate_count, filtered_rows = _validate_cleaned_csv(path, opportunity_types)
    stats: Counter = Counter(cleaned_rows=cleaned_rows, skipped_duplicate_cleaned_id=duplicate_count,
                             skipped_unselected_type=filtered_rows)
    internship_table = Internship.__table__
    link_table = InternshipSkill.__table__
    skill_table = Skill.__table__

    # Skill names are a small vocabulary. Seed only missing names and read back IDs
    # after conflict handling, so concurrent importers also use the canonical IDs.
    with database_engine.begin() as connection:
        existing_count = connection.execute(select(func.count()).select_from(internship_table).where(
            internship_table.c.source_dataset == DATASET_SOURCE)).scalar_one()
        existing_skill_names = {
            str(name).casefold() for (name,) in connection.execute(select(skill_table.c.name)).all()
        }
        new_skill_rows = []
        for normalized, name in skill_names.items():
            if normalized not in existing_skill_names:
                now = datetime.now(timezone.utc)
                new_skill_rows.append({"id": str(uuid.uuid4()), "name": name, "category": "Imported job skill",
                                       "created_at": now, "updated_at": now})
        stats["skill_catalog_added"] = _insert_ignore(connection, skill_table, new_skill_rows, [skill_table.c.name])

        skill_id_by_name = {
            str(name).casefold(): skill_id for skill_id, name in
            connection.execute(select(skill_table.c.id, skill_table.c.name)).all()
            if str(name).casefold() in skill_names
        }
        # Existing hand-curated records are kept intact; only fill missing skill
        # association rows needed by the normalized skill search.
        curated_rows = connection.execute(select(internship_table.c.id, internship_table.c.required_skills)
                                          .where(internship_table.c.source_job_id.is_(None))).all()
        curated_links = []
        curated_ids = [row_id for row_id, _ in curated_rows]
        existing_curated_links = set()
        for start in range(0, len(curated_ids), 500):
            subset = curated_ids[start:start + 500]
            existing_curated_links.update(connection.execute(select(link_table.c.internship_id, link_table.c.skill_id)
                                                             .where(link_table.c.internship_id.in_(subset))).all())
        now = datetime.now(timezone.utc)
        for opportunity_id, raw_skills in curated_rows:
            names = raw_skills if isinstance(raw_skills, list) else json.loads(raw_skills or "[]")
            for name in names:
                skill_id = skill_id_by_name.get(str(name).casefold())
                if skill_id and (opportunity_id, skill_id) not in existing_curated_links:
                    curated_links.append({"id": str(uuid.uuid4()), "internship_id": opportunity_id,
                                          "skill_id": skill_id, "created_at": now, "updated_at": now})
                    existing_curated_links.add((opportunity_id, skill_id))
        stats["curated_skill_links_added"] = _insert_ignore(connection, link_table, curated_links,
                                                              [link_table.c.internship_id, link_table.c.skill_id])

    stats["existing_source_rows_before_import"] = int(existing_count)
    source_ids_seen: set[str] = set()
    with path.open("r", encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        batch: list[dict] = []

        def import_batch(rows: list[dict]) -> None:
            if not rows:
                return
            unique_rows = []
            for row in rows:
                source_id = (row.get("source_job_id") or "").strip()
                if not source_id:
                    stats["skipped_missing_source_id"] += 1
                    continue
                if source_id in source_ids_seen:
                    continue
                source_ids_seen.add(source_id)
                parsed = _opportunity_values(row, skill_id_by_name)
                if parsed is None:
                    stats["skipped_invalid_cleaned_row"] += 1
                    continue
                values, _ = parsed
                unique_rows.append((row, values))
            if not unique_rows:
                return
            ids = [values["source_job_id"] for _, values in unique_rows]
            with database_engine.begin() as connection:
                before = {source_id for (source_id,) in connection.execute(
                    select(internship_table.c.source_job_id).where(
                        internship_table.c.source_dataset == DATASET_SOURCE,
                        internship_table.c.source_job_id.in_(ids)))
                }
                stats["skipped_already_imported"] += len(before)
                pending_values = [values for _, values in unique_rows if values["source_job_id"] not in before]
                inserted_count = _insert_ignore(connection, internship_table, pending_values,
                                                  [internship_table.c.source_dataset, internship_table.c.source_job_id])
                stats["imported"] += inserted_count
                actual_rows = connection.execute(select(internship_table.c.id, internship_table.c.source_job_id).where(
                    internship_table.c.source_dataset == DATASET_SOURCE,
                    internship_table.c.source_job_id.in_(ids))).all()
                opportunity_id_by_source = {source_id: opportunity_id for opportunity_id, source_id in actual_rows}
                inserted_sources = {
                    values["source_job_id"] for values in pending_values
                    if opportunity_id_by_source.get(values["source_job_id"]) == values["id"]
                }
                stats["skipped_already_imported"] += len(pending_values) - len(inserted_sources)
                for _, values in unique_rows:
                    if values["source_job_id"] in inserted_sources:
                        stats[f"category:{values['opportunity_type']}"] += 1
                links = []
                for row, values in unique_rows:
                    opportunity_id = opportunity_id_by_source.get(values["source_job_id"])
                    if not opportunity_id:
                        continue
                    skills = _json_list(row.get("required_skills_json"))
                    now = datetime.now(timezone.utc)
                    for skill_name in skills:
                        skill_id = skill_id_by_name.get(skill_name.casefold())
                        if skill_id:
                            links.append({"id": str(uuid.uuid4()), "internship_id": opportunity_id,
                                          "skill_id": skill_id, "created_at": now, "updated_at": now})
                added_links = 0
                for start in range(0, len(links), 500):
                    added_links += _insert_ignore(connection, link_table, links[start:start + 500],
                                                  [link_table.c.internship_id, link_table.c.skill_id])
                stats["skill_links_added"] += added_links

        for row in reader:
            row_type = (row.get("opportunity_type") or "OTHER").strip().upper()
            if opportunity_types and row_type not in opportunity_types:
                continue
            batch.append(row)
            if len(batch) >= batch_size:
                import_batch(batch)
                batch = []
        import_batch(batch)

    stats["source_dataset"] = DATASET_SOURCE
    stats["batch_size"] = batch_size
    stats["unique_cleaned_source_ids"] = len(source_ids_seen)
    stats.setdefault("imported", 0)
    stats.setdefault("skipped_already_imported", 0)
    stats.setdefault("skill_links_added", 0)
    return {key: int(value) if isinstance(value, int) else value for key, value in sorted(stats.items())}
