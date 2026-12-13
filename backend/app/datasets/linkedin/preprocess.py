"""Join and clean LinkedIn snapshot CSVs into a separate, reusable opportunity CSV."""
from collections import Counter, defaultdict
from datetime import datetime, timezone
import csv
import json
import math
import os
from pathlib import Path
import tempfile

from app.datasets.linkedin.reader import LinkedInDataset


CLEAN_FIELDS = [
    "source_job_id", "title", "organization", "description", "location", "source_company_id",
    "company_url", "company_description", "company_employee_count", "company_follower_count",
    "company_industries_json", "company_specialities_json", "required_skills_json", "industry_names_json",
    "benefits_json", "opportunity_type", "source_work_type", "experience_level", "source_experience_level",
    "application_url", "job_posting_url", "salary_min", "salary_median", "salary_max",
    "salary_normalized_annual", "salary_currency", "salary_pay_period", "salary_compensation_type",
    "listed_at", "original_listed_at", "expires_at", "closed_at",
]


def clean_text(value: str | None) -> str | None:
    if value is None:
        return None
    result = " ".join(value.split())
    return result or None


def normalize_id(value: str | None) -> str | None:
    value = (value or "").strip()
    if not value:
        return None
    try:
        number = float(value)
        if math.isfinite(number) and number.is_integer():
            return str(int(number))
    except ValueError:
        pass
    return value


def numeric(value: str | None, counters: Counter, field: str) -> float | None:
    value = (value or "").strip()
    if not value:
        return None
    try:
        number = float(value)
        if math.isfinite(number):
            return number
    except ValueError:
        pass
    counters[f"invalid_numeric:{field}"] += 1
    return None


def epoch(value: str | None, unit: str, counters: Counter, field: str) -> str | None:
    number = numeric(value, counters, field)
    if number is None:
        return None
    try:
        seconds = number / 1000 if unit == "milliseconds" else number
        return datetime.fromtimestamp(seconds, timezone.utc).isoformat()
    except (OverflowError, OSError, ValueError):
        counters[f"invalid_date:{field}"] += 1
        return None


def work_category(value: str | None) -> str:
    code = (value or "").strip().upper().replace("-", "_").replace(" ", "_")
    return code if code in {"INTERNSHIP", "FULL_TIME", "PART_TIME", "CONTRACT"} else "OTHER"


def experience_category(value: str | None) -> str | None:
    value = clean_text(value)
    if value is None:
        return None
    key = value.casefold().replace("-", " ")
    return {
        "entry level": "ENTRY_LEVEL", "mid senior level": "MID_SENIOR_LEVEL", "associate": "ASSOCIATE",
        "director": "DIRECTOR", "executive": "EXECUTIVE", "internship": "INTERNSHIP",
    }.get(key, "OTHER")


def _load_mapping(dataset: LinkedInDataset, member: str, key_col: str, value_col: str, counters: Counter) -> dict[str, str]:
    result: dict[str, str] = {}
    with dataset.csv(member) as reader:
        for row in reader:
            key = normalize_id(row.get(key_col))
            value = clean_text(row.get(value_col))
            if key and value:
                result[key] = value
            elif key:
                counters[f"blank_mapping:{member}"] += 1
    return result


def _group_values(dataset: LinkedInDataset, member: str, key_col: str, value_col: str, counters: Counter) -> dict[str, list[str]]:
    groups: dict[str, set[str]] = defaultdict(set)
    with dataset.csv(member) as reader:
        for row in reader:
            key = normalize_id(row.get(key_col))
            value = clean_text(row.get(value_col))
            if key and value:
                groups[key].add(value)
            else:
                counters[f"invalid_relationship:{member}"] += 1
    return {key: sorted(values, key=str.casefold) for key, values in groups.items()}


def preprocess_dataset(source: str | Path, output_csv: str | Path) -> dict:
    """Write cleaned records atomically; the source ZIP or directory is never modified."""
    output_path = Path(output_csv).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    counters: Counter = Counter()
    temp_name = None
    try:
        with LinkedInDataset(source) as dataset:
            industries = _load_mapping(dataset, "mappings/industries.csv", "industry_id", "industry_name", counters)
            skills = _load_mapping(dataset, "mappings/skills.csv", "skill_abr", "skill_name", counters)
            companies: dict[str, dict] = {}
            with dataset.csv("companies/companies.csv") as reader:
                for row in reader:
                    cid = normalize_id(row.get("company_id"))
                    if cid and cid not in companies:
                        companies[cid] = row
                    elif cid:
                        counters["duplicate_companies"] += 1
            company_industries = _group_values(dataset, "companies/company_industries.csv", "company_id", "industry", counters)
            company_specialities = _group_values(dataset, "companies/company_specialities.csv", "company_id", "speciality", counters)
            benefits = _group_values(dataset, "jobs/benefits.csv", "job_id", "type", counters)
            job_skill_codes = _group_values(dataset, "jobs/job_skills.csv", "job_id", "skill_abr", counters)
            job_industry_ids = _group_values(dataset, "jobs/job_industries.csv", "job_id", "industry_id", counters)
            salary_rows: dict[str, dict] = {}
            with dataset.csv("jobs/salaries.csv") as reader:
                for row in reader:
                    jid = normalize_id(row.get("job_id"))
                    if jid and jid not in salary_rows:
                        salary_rows[jid] = row
                    elif jid:
                        counters["duplicate_salary_job_rows"] += 1
            employee_counts: dict[str, tuple[float, dict]] = {}
            with dataset.csv("companies/employee_counts.csv") as reader:
                for row in reader:
                    cid = normalize_id(row.get("company_id"))
                    recorded = numeric(row.get("time_recorded"), counters, "employee_counts.time_recorded")
                    if cid and recorded is not None:
                        current = employee_counts.get(cid)
                        if current is None or recorded > current[0]:
                            employee_counts[cid] = (recorded, row)
                        elif recorded == current[0]:
                            counters["duplicate_employee_count_time"] += 1

            seen_jobs: set[str] = set()
            with tempfile.NamedTemporaryFile("w", encoding="utf-8", newline="", delete=False,
                                             dir=output_path.parent, suffix=".tmp") as output:
                temp_name = output.name
                writer = csv.DictWriter(output, fieldnames=CLEAN_FIELDS, extrasaction="ignore")
                writer.writeheader()
                with dataset.csv("postings.csv") as reader:
                    for row in reader:
                        counters["input_postings"] += 1
                        original_id = (row.get("job_id") or "").strip()
                        jid = normalize_id(original_id)
                        if not jid:
                            counters["rejected_missing_job_id"] += 1
                            continue
                        if jid in seen_jobs:
                            counters["duplicate_postings"] += 1
                            continue
                        seen_jobs.add(jid)
                        title = clean_text(row.get("title"))
                        if not title:
                            counters["rejected_missing_title"] += 1
                            continue
                        company_id = normalize_id(row.get("company_id"))
                        company = companies.get(company_id or "", {})
                        organization = clean_text(row.get("company_name")) or clean_text(company.get("name"))
                        if not organization:
                            counters["missing_organization_after_company_join"] += 1
                        description = (row.get("description") or "").strip()
                        if not description:
                            counters["missing_description_in_source"] += 1
                        if not organization:
                            counters["rejected_missing_company"] += 1
                            continue
                        if not description:
                            counters["rejected_missing_description"] += 1
                            continue
                        if company_id and not company:
                            counters["unmatched_company_id"] += 1
                        mapped_skills = set()
                        for code in job_skill_codes.get(jid, []):
                            name = skills.get(code)
                            if name:
                                mapped_skills.add(name)
                            else:
                                counters["unmapped_job_skill_codes"] += 1
                        mapped_industries = set()
                        for industry_id in job_industry_ids.get(jid, []):
                            name = industries.get(industry_id)
                            if name:
                                mapped_industries.add(name)
                            else:
                                counters["unmapped_job_industry_ids"] += 1
                        salary = salary_rows.get(jid, {})
                        def salary_value(field: str) -> str | None:
                            # Posting values take precedence; the auxiliary salary table fills blanks only.
                            return (row.get(field) or "").strip() or (salary.get(field) or "").strip() or None
                        c_id = company_id
                        employee = employee_counts.get(c_id or "", (0, {}))[1]
                        employee_count = numeric(employee.get("employee_count"), counters, "employee_counts.employee_count")
                        follower_count = numeric(employee.get("follower_count"), counters, "employee_counts.follower_count")
                        def as_int(value):
                            return int(value) if value is not None and value.is_integer() else None
                        record = {
                            "source_job_id": original_id,
                            "title": title,
                            "organization": organization,
                            "description": description,
                            "location": clean_text(row.get("location")),
                            "source_company_id": c_id,
                            "company_url": clean_text(company.get("url")),
                            "company_description": (company.get("description") or "").strip() or None,
                            "company_employee_count": as_int(employee_count),
                            "company_follower_count": as_int(follower_count),
                            "company_industries_json": json.dumps(company_industries.get(c_id or "", []), ensure_ascii=False),
                            "company_specialities_json": json.dumps(company_specialities.get(c_id or "", []), ensure_ascii=False),
                            "required_skills_json": json.dumps(sorted(mapped_skills, key=str.casefold), ensure_ascii=False),
                            "industry_names_json": json.dumps(sorted(mapped_industries, key=str.casefold), ensure_ascii=False),
                            "benefits_json": json.dumps(benefits.get(jid, []), ensure_ascii=False),
                            "opportunity_type": work_category(row.get("work_type")),
                            "source_work_type": clean_text(row.get("work_type")),
                            "experience_level": experience_category(row.get("formatted_experience_level")),
                            "source_experience_level": clean_text(row.get("formatted_experience_level")),
                            "application_url": clean_text(row.get("application_url")),
                            "job_posting_url": clean_text(row.get("job_posting_url")),
                            "salary_min": numeric(salary_value("min_salary"), counters, "salary.min_salary"),
                            "salary_median": numeric(salary_value("med_salary"), counters, "salary.med_salary"),
                            "salary_max": numeric(salary_value("max_salary"), counters, "salary.max_salary"),
                            "salary_normalized_annual": numeric(row.get("normalized_salary"), counters, "postings.normalized_salary"),
                            "salary_currency": clean_text(row.get("currency") or salary.get("currency")),
                            "salary_pay_period": clean_text(row.get("pay_period") or salary.get("pay_period")),
                            "salary_compensation_type": clean_text(row.get("compensation_type") or salary.get("compensation_type")),
                            "listed_at": epoch(row.get("listed_time"), "milliseconds", counters, "postings.listed_time"),
                            "original_listed_at": epoch(row.get("original_listed_time"), "milliseconds", counters, "postings.original_listed_time"),
                            "expires_at": epoch(row.get("expiry"), "milliseconds", counters, "postings.expiry"),
                            "closed_at": epoch(row.get("closed_time"), "milliseconds", counters, "postings.closed_time"),
                        }
                        writer.writerow(record)
                        counters["cleaned_postings"] += 1
                        counters[f"category:{record['opportunity_type']}"] += 1
                        counters["postings_with_skills"] += bool(mapped_skills)
                        counters["postings_with_industry"] += bool(mapped_industries)
                        counters["postings_with_salary"] += any(record[key] is not None for key in ["salary_min", "salary_median", "salary_max"])
                        counters["postings_with_company_record"] += bool(company)
            os.replace(temp_name, output_path)
            temp_name = None
    finally:
        if temp_name and Path(temp_name).exists():
            Path(temp_name).unlink()
    stats = {key: int(value) for key, value in sorted(counters.items())}
    try:
        stats["output_path"] = output_path.relative_to(Path.cwd()).as_posix()
    except ValueError:
        stats["output_path"] = output_path.name
    return stats
