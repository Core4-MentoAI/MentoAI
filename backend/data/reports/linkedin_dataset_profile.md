# LinkedIn Job Postings Dataset Profile

- Source snapshot: `archive (3).zip` (read-only)
- CSV files: 11
- Compressed archive size: 166,472,808 bytes
- CSV uncompressed size: 556,502,912 bytes

Raw values were inspected from CSV; identifiers remain strings in the pipeline to preserve source IDs and ZIP codes.

## File profiles

### `postings.csv`

Rows: 123,849; key: `job_id`; unique keys: 123849; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `job_id` | integer-like | 0 |
| `company_name` | integer-like, text-like | 1,719 |
| `title` | integer-like, text-like | 0 |
| `description` | text-like | 7 |
| `max_salary` | decimal-like, integer-like | 94,056 |
| `pay_period` | text-like | 87,776 |
| `location` | text-like | 0 |
| `company_id` | integer-like | 1,717 |
| `views` | integer-like | 1,689 |
| `med_salary` | decimal-like, integer-like | 117,569 |
| `min_salary` | decimal-like, integer-like | 94,056 |
| `formatted_work_type` | text-like | 0 |
| `applies` | integer-like | 100,529 |
| `original_listed_time` | integer-like | 0 |
| `remote_allowed` | integer-like | 108,603 |
| `job_posting_url` | text-like | 0 |
| `application_url` | text-like | 36,665 |
| `application_type` | text-like | 0 |
| `expiry` | integer-like | 0 |
| `closed_time` | integer-like | 122,776 |
| `formatted_experience_level` | text-like | 29,409 |
| `skills_desc` | text-like | 121,410 |
| `listed_time` | integer-like | 0 |
| `posting_domain` | text-like | 39,968 |
| `sponsored` | integer-like | 0 |
| `work_type` | text-like | 0 |
| `currency` | text-like | 87,776 |
| `compensation_type` | text-like | 87,776 |
| `normalized_salary` | decimal-like, integer-like | 87,776 |
| `zip_code` | integer-like | 20,872 |
| `fips` | integer-like | 27,415 |

### `companies/companies.csv`

Rows: 24,473; key: `company_id`; unique keys: 24473; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `company_id` | integer-like | 0 |
| `name` | integer-like, text-like | 1 |
| `description` | integer-like, text-like | 297 |
| `company_size` | integer-like | 2,774 |
| `state` | integer-like, text-like | 22 |
| `country` | integer-like, text-like | 0 |
| `city` | integer-like, text-like | 1 |
| `zip_code` | integer-like, text-like | 29 |
| `address` | integer-like, text-like | 22 |
| `url` | text-like | 0 |

### `companies/company_industries.csv`

Rows: 24,375; key: `company_id, industry`; unique keys: 24375; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `company_id` | integer-like | 0 |
| `industry` | text-like | 0 |

### `companies/company_specialities.csv`

Rows: 169,387; key: `company_id, speciality`; unique keys: 169214; duplicate key rows: 173; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `company_id` | integer-like | 0 |
| `speciality` | integer-like, text-like | 0 |

### `companies/employee_counts.csv`

Rows: 35,787; key: `company_id, time_recorded`; unique keys: 35665; duplicate key rows: 122; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `company_id` | integer-like | 0 |
| `employee_count` | integer-like | 0 |
| `follower_count` | integer-like | 0 |
| `time_recorded` | integer-like | 0 |

### `jobs/benefits.csv`

Rows: 67,943; key: `job_id, type`; unique keys: 67943; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `job_id` | integer-like | 0 |
| `inferred` | integer-like | 0 |
| `type` | text-like | 0 |

### `jobs/job_industries.csv`

Rows: 164,808; key: `job_id, industry_id`; unique keys: 164808; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `job_id` | integer-like | 0 |
| `industry_id` | integer-like | 0 |

### `jobs/job_skills.csv`

Rows: 213,768; key: `job_id, skill_abr`; unique keys: 213768; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `job_id` | integer-like | 0 |
| `skill_abr` | text-like | 0 |

### `jobs/salaries.csv`

Rows: 40,785; key: `salary_id`; unique keys: 40785; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `salary_id` | integer-like | 0 |
| `job_id` | integer-like | 0 |
| `max_salary` | decimal-like, integer-like | 6,838 |
| `med_salary` | decimal-like, integer-like | 33,947 |
| `min_salary` | decimal-like, integer-like | 6,838 |
| `pay_period` | text-like | 0 |
| `currency` | text-like | 0 |
| `compensation_type` | text-like | 0 |

### `mappings/industries.csv`

Rows: 422; key: `industry_id`; unique keys: 422; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `industry_id` | integer-like | 0 |
| `industry_name` | text-like | 34 |

### `mappings/skills.csv`

Rows: 35; key: `skill_abr`; unique keys: 35; duplicate key rows: 0; missing key rows: 0.

| Column | Observed value type | Missing values |
| --- | --- | ---: |
| `skill_abr` | text-like | 0 |
| `skill_name` | text-like | 0 |

## Posting dates

Epoch timestamps were interpreted as milliseconds (UTC) after inspecting their values.

- `original_listed_time`: 2023-12-05T21:08:53+00:00 through 2024-04-20T00:26:43+00:00 (123,849 values)
- `listed_time`: 2024-03-24T21:50:14+00:00 through 2024-04-20T00:26:56+00:00 (123,849 values)
- `expiry`: 2024-04-12T06:30:48+00:00 through 2024-10-17T00:26:36+00:00 (123,849 values)
- `closed_time`: 2024-04-05T19:38:52+00:00 through 2024-04-19T21:28:27+00:00 (1,073 values)

## Work type and internship classification

Exact `work_type == INTERNSHIP` records: **983**.
Titles mentioning intern: 1,876; among non-`INTERNSHIP` work types: 1,049. Title text is not used to promote postings into the internship category.
Internship records linked to a salary-table row: 247.

Work-type values:
- `CONTRACT`: 12,117
- `FULL_TIME`: 98,814
- `INTERNSHIP`: 983
- `OTHER`: 487
- `PART_TIME`: 9,696
- `TEMPORARY`: 1,190
- `VOLUNTEER`: 562

Experience-level values:
- `<NULL>`: 29,409
- `Associate`: 9,826
- `Director`: 3,746
- `Entry level`: 36,708
- `Executive`: 1,222
- `Internship`: 1,449
- `Mid-Senior level`: 41,489

Missing internship fields (raw postings):
- `application_url`: 315
- `company_id`: 28
- `company_name`: 28
- `salary_all_fields`: 736

## Relationship checks

Rows not linked to a posting are reported and excluded from enrichment joins; source CSV rows remain unchanged.

| Relationship | Rows | Missing references | Unmatched references |
| --- | ---: | ---: | ---: |
| `postings.csv.company_id->companies/companies.csv.company_id` | 123,849 | 1,717 | 1 |
| `companies/company_industries.csv.company_id->companies/companies.csv.company_id` | 24,375 | 0 | 0 |
| `companies/company_specialities.csv.company_id->companies/companies.csv.company_id` | 169,387 | 0 | 0 |
| `companies/employee_counts.csv.company_id->companies/companies.csv.company_id` | 35,787 | 0 | 0 |
| `jobs/benefits.csv.job_id->postings.csv.job_id` | 67,943 | 0 | 2,550 |
| `jobs/job_industries.csv.job_id->postings.csv.job_id` | 164,808 | 0 | 5,845 |
| `jobs/job_industries.csv.industry_id->mappings/industries.csv.industry_id` | 164,808 | 0 | 0 |
| `jobs/job_skills.csv.job_id->postings.csv.job_id` | 213,768 | 0 | 7,990 |
| `jobs/job_skills.csv.skill_abr->mappings/skills.csv.skill_abr` | 213,768 | 0 | 0 |
| `jobs/salaries.csv.job_id->postings.csv.job_id` | 40,785 | 0 | 4,712 |

## Invalid and missing posting data

Missing required listing ID or title: 0.
- Missing `application_url`: 36,665
- Missing `company_name`: 1,719
- Missing `company_id`: 1,717
- Invalid `application_url` values: 51
- Missing `description`: 7

## Preprocessing decisions

- Deduplicate postings by `job_id`; deduplicate relationship files by their inspected composite keys.
- Classify internship only from the exact normalized work-type field. Other work categories remain separate; temporary, volunteer, and unknown values map to `OTHER` while their raw work type is retained.
- Join jobs to companies by normalized `company_id`, job skills to `mappings/skills.csv` by `skill_abr`, job industries to `mappings/industries.csv` by `industry_id`, and auxiliary job data by `job_id`.
- Treat empty CSV cells as missing. Do not synthesize company, salary, URL, skills, industry, or eligibility details.
- Store the imported snapshot as historical data. Its dates do not indicate live vacancies or Indian internship availability.
