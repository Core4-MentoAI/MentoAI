"""Full-file profiling and relationship audits for the LinkedIn CSV snapshot."""
from collections import Counter, defaultdict
from datetime import datetime, timezone
import math
from urllib.parse import urlparse
from pathlib import Path
import zipfile

from app.datasets.linkedin.reader import LinkedInDataset, REQUIRED_FILES
from app.datasets.linkedin.preprocess import normalize_id


KEYS = {
    "postings.csv": ("job_id",),
    "companies/companies.csv": ("company_id",),
    "companies/company_industries.csv": ("company_id", "industry"),
    "companies/company_specialities.csv": ("company_id", "speciality"),
    "companies/employee_counts.csv": ("company_id", "time_recorded"),
    "jobs/benefits.csv": ("job_id", "type"),
    "jobs/job_industries.csv": ("job_id", "industry_id"),
    "jobs/job_skills.csv": ("job_id", "skill_abr"),
    "jobs/salaries.csv": ("salary_id",),
    "mappings/industries.csv": ("industry_id",),
    "mappings/skills.csv": ("skill_abr",),
}


def _kind(value: str) -> str:
    try:
        number = float(value)
        if math.isfinite(number):
            return "integer-like" if number.is_integer() else "decimal-like"
    except ValueError:
        pass
    return "text-like"


def _key_part(value: str | None) -> str:
    value = (value or "").strip()
    return normalize_id(value) or ""


def _epoch(value: str | None):
    try:
        return datetime.fromtimestamp(float(value) / 1000, timezone.utc)
    except (ValueError, TypeError, OverflowError, OSError):
        return None


def profile_dataset(source: str | Path) -> dict:
    report: dict = {"source_name": Path(source).name if Path(source).is_file() else str(source),
                    "files": {}, "duplicate_keys": {}, "relationships": {}, "dates": {}, "internships": {}, "invalid_postings": {}}
    archive = zipfile.ZipFile(source) if Path(source).is_file() else None
    try:
        if archive:
            report["archive_bytes"] = Path(source).stat().st_size
            report["archive_members"] = len(archive.infolist())
            report["csv_files"] = [name for name in archive.namelist() if name.lower().endswith(".csv")]
            report["uncompressed_bytes"] = sum(info.file_size for info in archive.infolist() if info.filename.lower().endswith(".csv"))
        date_values = defaultdict(list)
        for member in REQUIRED_FILES:
            rows = 0
            nulls: Counter = Counter()
            types: dict[str, Counter] = defaultdict(Counter)
            fields: list[str] = []
            duplicate_count = missing_key_count = 0
            unique: set[tuple[str, ...]] = set()
            work_types: Counter = Counter()
            experience: Counter = Counter()
            title_mentions = nonintern_mentions = 0
            missing_posting: Counter = Counter()
            internship_missing: Counter = Counter()
            internship_ids: set[str] = set()
            with LinkedInDataset(source) as dataset, dataset.csv(member) as reader:
                fields = list(reader.fieldnames or [])
                key_fields = KEYS.get(member, ())
                for row in reader:
                    rows += 1
                    for field in fields:
                        value = (row.get(field) or "").strip()
                        if not value or value.casefold() in {"null", "none", "nan", "na", "n/a"}:
                            nulls[field] += 1
                        else:
                            types[field][_kind(value)] += 1
                    if key_fields:
                        key = tuple(_key_part(row.get(field)) if field in {"job_id", "company_id", "industry_id", "salary_id"} else (row.get(field) or "").strip().casefold() for field in key_fields)
                        if any(not part for part in key):
                            missing_key_count += 1
                        elif key in unique:
                            duplicate_count += 1
                        else:
                            unique.add(key)
                    if member == "postings.csv":
                        jid = normalize_id(row.get("job_id"))
                        work = (row.get("work_type") or "").strip().upper()
                        work_types[work or "<NULL>"] += 1
                        if work == "INTERNSHIP" and jid:
                            internship_ids.add(jid)
                        level = (row.get("formatted_experience_level") or "").strip() or "<NULL>"
                        experience[level] += 1
                        title_has_intern = "intern" in (row.get("title") or "").casefold()
                        title_mentions += title_has_intern
                        nonintern_mentions += title_has_intern and work != "INTERNSHIP"
                        for field in ("job_id", "title", "company_name", "company_id", "description", "location", "application_url"):
                            if not (row.get(field) or "").strip():
                                missing_posting[field] += 1
                                if work == "INTERNSHIP":
                                    internship_missing[field] += 1
                        if work == "INTERNSHIP" and not any((row.get(f) or "").strip() for f in ("max_salary", "med_salary", "min_salary")):
                            internship_missing["salary_all_fields"] += 1
                        for field in ("original_listed_time", "listed_time", "expiry", "closed_time"):
                            raw_time = (row.get(field) or "").strip()
                            if raw_time:
                                parsed = _epoch(raw_time)
                                if parsed:
                                    date_values[field].append(parsed)
                                else:
                                    date_values[f"invalid:{field}"].append(raw_time)
                        parsed_salary = {}
                        for field in ("min_salary", "med_salary", "max_salary", "normalized_salary"):
                            raw_number = (row.get(field) or "").strip()
                            if raw_number:
                                try:
                                    number = float(raw_number)
                                    if not math.isfinite(number):
                                        raise ValueError
                                    parsed_salary[field] = number
                                    if number < 0:
                                        missing_posting["negative_salary_value"] += 1
                                except ValueError:
                                    missing_posting[f"invalid_numeric_{field}"] += 1
                        if parsed_salary.get("min_salary") is not None and parsed_salary.get("max_salary") is not None and parsed_salary["min_salary"] > parsed_salary["max_salary"]:
                            missing_posting["salary_min_greater_than_max"] += 1
                        try:
                            if (row.get("application_url") or "").strip():
                                parsed_url = urlparse(row["application_url"].strip())
                                if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc:
                                    missing_posting["invalid_application_url"] += 1
                        except ValueError:
                            missing_posting["invalid_application_url"] += 1
            report["files"][member] = {"rows": rows, "columns": fields,
                "field_types": {field: ", ".join(sorted(types[field])) if types[field] else "all missing" for field in fields},
                "missing": {field: nulls[field] for field in fields if nulls[field]},
                "duplicate_composite_keys": duplicate_count, "missing_key_rows": missing_key_count,
                "unique_key_count": len(unique) if KEYS.get(member) else None, "key_columns": list(KEYS.get(member, ())) }
            if member == "postings.csv":
                report["internships"] = {"exact_work_type_count": work_types.get("INTERNSHIP", 0),
                    "work_type_counts": dict(work_types), "experience_level_counts": dict(experience),
                    "title_mentions_intern": title_mentions, "title_mentions_but_not_internship_work_type": nonintern_mentions,
                    "missing_fields": dict(internship_missing), "ids": sorted(internship_ids)}
                report["invalid_postings"] = {**dict(missing_posting), "invalid_listing_key_or_title": missing_posting["job_id"] + missing_posting["title"]}
        def idset(member: str, column: str) -> set[str]:
            result = set()
            with LinkedInDataset(source) as dataset, dataset.csv(member) as reader:
                for row in reader:
                    value = normalize_id(row.get(column))
                    if value:
                        result.add(value)
            return result
        target_sets = {
            "postings.csv": idset("postings.csv", "job_id"),
            "companies/companies.csv": idset("companies/companies.csv", "company_id"),
            "mappings/industries.csv": idset("mappings/industries.csv", "industry_id"),
            "mappings/skills.csv": idset("mappings/skills.csv", "skill_abr"),
        }
        relations = [
            ("postings.csv", "company_id", "companies/companies.csv"),
            ("companies/company_industries.csv", "company_id", "companies/companies.csv"),
            ("companies/company_specialities.csv", "company_id", "companies/companies.csv"),
            ("companies/employee_counts.csv", "company_id", "companies/companies.csv"),
            ("jobs/benefits.csv", "job_id", "postings.csv"),
            ("jobs/job_industries.csv", "job_id", "postings.csv"),
            ("jobs/job_industries.csv", "industry_id", "mappings/industries.csv"),
            ("jobs/job_skills.csv", "job_id", "postings.csv"),
            ("jobs/job_skills.csv", "skill_abr", "mappings/skills.csv"),
            ("jobs/salaries.csv", "job_id", "postings.csv"),
        ]
        for member, column, target in relations:
            missing = orphan = total = 0
            target_col = "job_id" if target == "postings.csv" else "company_id" if target == "companies/companies.csv" else "industry_id" if target == "mappings/industries.csv" else "skill_abr"
            targets = target_sets[target]
            with LinkedInDataset(source) as dataset, dataset.csv(member) as reader:
                for row in reader:
                    total += 1
                    value = normalize_id(row.get(column))
                    if not value:
                        missing += 1
                    elif value not in targets:
                        orphan += 1
            report["relationships"][f"{member}.{column}->{target}.{target_col}"] = {"rows": total, "missing_reference": missing, "unmatched_reference": orphan}
        salary_job_ids = idset("jobs/salaries.csv", "job_id")
        report["internships"]["with_salary_table_record"] = len(set(report["internships"].pop("ids")) & salary_job_ids)
        report["dates"] = {name: {"minimum_utc": min(values).isoformat(), "maximum_utc": max(values).isoformat(), "valid_count": len(values)}
                           for name, values in date_values.items() if not name.startswith("invalid:") and values}
        report["dates"]["invalid_values"] = {name.removeprefix("invalid:"): len(values) for name, values in date_values.items() if name.startswith("invalid:")}
    finally:
        if archive:
            archive.close()
    return report


def render_markdown(report: dict) -> str:
    lines = ["# LinkedIn Job Postings Dataset Profile", "",
             f"- Source snapshot: `{report['source_name']}` (read-only)",
             f"- CSV files: {len(report.get('csv_files', report['files']))}",
             f"- Compressed archive size: {report.get('archive_bytes', 0):,} bytes",
             f"- CSV uncompressed size: {report.get('uncompressed_bytes', 0):,} bytes", "",
             "Raw values were inspected from CSV; identifiers remain strings in the pipeline to preserve source IDs and ZIP codes.", "",
             "## File profiles", ""]
    for member, data in report["files"].items():
        lines += [f"### `{member}`", "", f"Rows: {data['rows']:,}; key: `{', '.join(data['key_columns']) or 'none'}`; unique keys: {data['unique_key_count']}; duplicate key rows: {data['duplicate_composite_keys']}; missing key rows: {data['missing_key_rows']}.", "",
                  "| Column | Observed value type | Missing values |", "| --- | --- | ---: |"]
        for col in data["columns"]:
            kind = data["field_types"].get(col, "all missing")
            lines.append(f"| `{col}` | {kind} | {data['missing'].get(col, 0):,} |")
        lines.append("")
    lines += ["## Posting dates", "", "Epoch timestamps were interpreted as milliseconds (UTC) after inspecting their values.", ""]
    for name, value in report["dates"].items():
        if name != "invalid_values":
            lines.append(f"- `{name}`: {value['minimum_utc']} through {value['maximum_utc']} ({value['valid_count']:,} values)")
    if report["dates"].get("invalid_values"):
        lines.append(f"- Invalid date values: `{report['dates']['invalid_values']}`")
    lines += ["", "## Work type and internship classification", "",
              f"Exact `work_type == INTERNSHIP` records: **{report['internships']['exact_work_type_count']:,}**.",
              f"Titles mentioning intern: {report['internships']['title_mentions_intern']:,}; among non-`INTERNSHIP` work types: {report['internships']['title_mentions_but_not_internship_work_type']:,}. Title text is not used to promote postings into the internship category.",
              f"Internship records linked to a salary-table row: {report['internships']['with_salary_table_record']:,}.",
              "", "Work-type values:"]
    lines.extend(f"- `{key}`: {count:,}" for key, count in sorted(report["internships"]["work_type_counts"].items()))
    lines += ["", "Experience-level values:"]
    lines.extend(f"- `{key}`: {count:,}" for key, count in sorted(report["internships"]["experience_level_counts"].items()))
    lines += ["", "Missing internship fields (raw postings):"]
    lines.extend(f"- `{key}`: {count:,}" for key, count in sorted(report["internships"]["missing_fields"].items()))
    lines += ["", "## Relationship checks", "", "Rows not linked to a posting are reported and excluded from enrichment joins; source CSV rows remain unchanged.", ""]
    lines += ["| Relationship | Rows | Missing references | Unmatched references |", "| --- | ---: | ---: | ---: |"]
    for name, value in report["relationships"].items():
        lines.append(f"| `{name}` | {value['rows']:,} | {value['missing_reference']:,} | {value['unmatched_reference']:,} |")
    lines += ["", "## Invalid and missing posting data", "", f"Missing required listing ID or title: {report['invalid_postings']['invalid_listing_key_or_title']:,}."]
    for field, count in report["invalid_postings"].items():
        if field == "invalid_listing_key_or_title" or not count:
            continue
        if field.startswith("invalid_") or field.startswith("negative_") or field == "salary_min_greater_than_max":
            lines.append(f"- Invalid `{field.removeprefix('invalid_')}` values: {count:,}")
        else:
            lines.append(f"- Missing `{field}`: {count:,}")
    lines += ["", "## Preprocessing decisions", "",
              "- Deduplicate postings by `job_id`; deduplicate relationship files by their inspected composite keys.",
              "- Classify internship only from the exact normalized work-type field. Other work categories remain separate; temporary, volunteer, and unknown values map to `OTHER` while their raw work type is retained.",
              "- Join jobs to companies by normalized `company_id`, job skills to `mappings/skills.csv` by `skill_abr`, job industries to `mappings/industries.csv` by `industry_id`, and auxiliary job data by `job_id`.",
              "- Treat empty CSV cells as missing. Do not synthesize company, salary, URL, skills, industry, or eligibility details.",
              "- Store the imported snapshot as historical data. Its dates do not indicate live vacancies or Indian internship availability.", ""]
    return "\n".join(lines)
