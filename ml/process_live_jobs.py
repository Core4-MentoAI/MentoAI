
import pandas as pd
import re
import html
def clean_html_description(value):
    text = str(value)

    # Decode HTML entities
    for _ in range(3):
        decoded = html.unescape(text)
        if decoded == text:
            break
        text = decoded

    # Remove HTML tags
    text = re.sub(r"<[^>]+>", " ", text)

    # Clean extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text
def detect_payment(description):
    text = str(description).lower()

    if any(word in text for word in [
        "unpaid internship",
        "without compensation",
        "no stipend"
    ]):
        return "Unpaid"

    if any(word in text for word in [
        "paid internship",
        "stipend",
        "monthly stipend",
        "salary",
        "compensation"
    ]):
        return "Paid"

    return "Not mentioned"


def extract_duration(description):
    text = str(description).lower()

    patterns = [
        r"\binternship\s+(?:duration|period)\s*(?:of|:)?\s*(\d+\s*(?:-|to)\s*\d+\s*(?:months?|weeks?)|\d+\s*(?:months?|weeks?))",
        r"\b(\d+\s*(?:-|to)\s*\d+\s*(?:months?|weeks?))\s+internship\b",
        r"\b(\d+\s*(?:months?|weeks?))\s+long internship\b"
    ]

    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            return match.group(1)

    return "Not mentioned"

# Load collected jobs
df = pd.read_csv("live_jobs_raw.csv")

# ==========================================
# 1. NORMALIZE TEXT
# ==========================================

df["location"] = df["location"].fillna("Unknown").astype(str)
df["description"] = df["description"].fillna("").astype(str)
df["description"] = df["description"].fillna("").apply(
    clean_html_description
)
df["payment_status"] = df["description"].apply(
    detect_payment
)

df["internship_duration"] = df["description"].apply(
    extract_duration
)

df["location_clean"] = (
    df["location"].str.lower().str.strip()
)

df["description_clean"] = (
    df["description"].str.lower()
)

# ==========================================
# 2. IDENTIFY INDIA-BASED LOCATIONS
# ==========================================

india_patterns = [
    r"\bindia\b",
    r"\bbengaluru\b",
    r"\bbangalore\b",
    r"\bmumbai\b",
    r"\bhyderabad\b",
    r"\bpune\b",
    r"\bnew delhi\b",
    r"\bdelhi\b",
    r"\bgurugram\b",
    r"\bgurgaon\b",
    r"\bnoida\b",
    r"\bchennai\b",
    r"\bkolkata\b",
    r"\bbhubaneswar\b"
]

india_regex = "|".join(india_patterns)

df["india_location"] = df["location_clean"].str.contains(
    india_regex, regex=True, na=False
)

# ==========================================
# 3. IDENTIFY REMOTE JOBS
# ==========================================

df["workplace_clean"] = (
    df["workplace_type"].fillna("").str.lower().str.strip()
)

df["remote_location"] = df["location_clean"].str.contains(
    r"\bremote\b", regex=True, na=False
)

df["is_remote"] = (
    df["workplace_clean"].eq("remote")
    | df["remote_location"]
)

# ==========================================
# 4. CHECK EXPLICIT INDIA ELIGIBILITY
# ==========================================

# Conservative check: look for India-specific
# remote eligibility wording, not just any mention of India.

india_remote_patterns = [
    r"remote\s+(?:within|in|from)\s+india",
    r"india\s*[-–,(]\s*remote",
    r"remote\s*[-–,(]\s*india",
    r"based\s+in\s+india",
    r"must\s+be\s+based\s+in\s+india",
    r"located\s+in\s+india"
]

india_remote_regex = "|".join(india_remote_patterns)

df["india_remote_eligibility_text"] = (
    df["location_clean"] + " " + df["description_clean"]
).str.contains(
    india_remote_regex, regex=True, na=False
)

# ==========================================
# 5. CLASSIFY JOBS
# ==========================================

def classify_job(row):

    if row["india_location"]:
        return "India-based"

    if row["is_remote"] and row["india_remote_eligibility_text"]:
        return "International remote - India eligibility indicated"

    if row["is_remote"]:
        return "Remote - India eligibility unverified"

    if row["location_clean"] in ["n/a", "unknown", ""]:
        return "Location unknown"

    return "Other international location"


df["location_category"] = df.apply(classify_job, axis=1)

# ==========================================
# 6. CHECK POSTING FRESHNESS
# ==========================================

# Convert posting dates from different API formats

def parse_posted_date(value):
    if pd.isna(value):
        return pd.NaT

    # Lever timestamps are in milliseconds
    if isinstance(value, (int, float)) or str(value).isdigit():
        return pd.to_datetime(
            int(value),
            unit="ms",
            errors="coerce",
            utc=True
        )

    # Greenhouse and Ashby date strings
    return pd.to_datetime(
        value,
        format="mixed",
        errors="coerce",
        utc=True
    )


df["posted_date_parsed"] = df["posted_date"].apply(parse_posted_date)

now = pd.Timestamp.now(tz="UTC")

df["posting_age_days"] = (
    now - df["posted_date_parsed"]
).dt.total_seconds() / 86400

df["freshness_status"] = "Unknown date"

df.loc[
    df["posting_age_days"].between(0, 30),
    "freshness_status"
] = "Posted within 30 days"

df.loc[
    df["posting_age_days"] > 30,
    "freshness_status"
] = "Older than 30 days"

df.loc[
    df["posting_age_days"] < 0,
    "freshness_status"
] = "Future date - review"


# ==========================================
# 7. CAREER ROLE CLASSIFICATION
# ==========================================


def classify_role(row):
    title = str(row["title"]).lower()
    description = str(row["description"]).lower()

    # First classify using the job title.
    ai_keywords = [
        "machine learning", "artificial intelligence",
        "ai engineer", "ai researcher", "gen ai",
        "generative ai", "deep learning",
        "data scientist", "nlp", "ml engineer"
    ]

    data_keywords = [
        "data analyst", "data engineer", "data scientist",
        "data science", "business intelligence",
        "analytics engineer", "data insights"
    ]

    software_keywords = [
        "software engineer", "software developer",
        "backend", "back-end", "frontend", "front-end",
        "full stack", "web developer", "java developer",
        "python developer", "application developer",
        "sde", "site reliability", "sre", "devops",
        "security engineer", "quality assurance",
        "qa engineer", "sdet", "automation engineer"
    ]

    if any(k in title for k in ai_keywords):
        return "AI/ML"

    if any(k in title for k in data_keywords):
        return "Data"

    if any(k in title for k in software_keywords):
        return "Software Development"

    # For generic titles like "Intern", inspect role-specific
    # responsibilities rather than the company's introduction.
    if re.search(r"\b(intern|internship)\b", title):
        data_role_phrases = [
            "data quality & data management intern",
            "data quality and data management intern",
            "data quality checks",
            "data management activities",
            "cleaning, organizing, and validating",
            "data cleaning",
            "data consolidation",
            "business analytics intern",
            "data analyst intern"
        ]

        if any(k in description for k in data_role_phrases):
            return "Data"

    return "Other"


df["career_category"] = df.apply(classify_role, axis=1)



# ==========================================
# 8. EXPERIENCE LEVEL CLASSIFICATION
# ==========================================

def classify_experience(title):
    title = str(title).lower()

    if re.search(r"\b(intern|internship)\b", title):
        return "Internship"

    if re.search(
        r"\b(senior|sr\.?|staff|principal|director|manager|head|vp|lead)\b",
        title
    ):
        return "Senior"

    if re.search(
        r"\b(junior|jr\.?|entry[- ]level|graduate|new grad|trainee|fresher|associate)\b",
        title
    ):
        return "Entry-level"

    return "Unspecified"



def classify_student_eligibility(row):
    title = str(row["title"]).lower()
    description = str(row["description"]).lower()
    career = str(row["career_category"])
    experience = str(row["experience_category"])
    employment_type = str(row.get("employment_type", "")).lower()

    text = title + " " + description
    normalized_text = (
        text.replace("–", "-")
            .replace("—", "-")
            .replace("’", "'")
    )

    # 1. Exclude unrelated roles
    if career == "Other":
        return "Not Target Role"

    # 2. Exclude senior roles
    if experience == "Senior":
        return "Not Suitable - Experience"

    # 3. Education requirements

    undergraduate_patterns = [
        "bachelor's",
        "bachelors",
        "bachelor degree",
        "bachelor's degree",
        "b.tech",
        "btech",
        "b.e.",
        "b.s.",
        "b.sc",
        "bca",
        "undergraduate",
        "currently pursuing",
        "pursuing a degree",
        "bs or ba",
        "bs degree",
        "ba degree"
    ]

    explicit_pg_only = [
        "phd students only",
        "ph.d. students only",
        "master's students only",
        "m.s. students only",
        "m.tech students only",
        "only for postgraduate students",
        "postgraduate students only",
        "must have a phd",
        "must hold a phd",
        "phd required",
        "ph.d. required",
        "master's degree required",
        "master's degree is required",
        "must have a master's degree",
        "must hold a master's degree"
    ]

    has_undergraduate = any(
        pattern in normalized_text
        for pattern in undergraduate_patterns
    )

    # Reject only when the description explicitly requires
    # postgraduate qualifications without a bachelor's alternative.
    if (
        any(pattern in normalized_text for pattern in explicit_pg_only)
        and not has_undergraduate
    ):
        return "Not Suitable - Education"

    # Do not reject just because PhD or Master's appears
    # somewhere in a job description.
    # A Bachelor's / BS / BA alternative may be acceptable.

    # 4. Graduation-year restrictions

    graduation_deadlines = re.findall(
        r"\b(?:degree|bachelor'?s degree|bachelor'?s)\b"
        r".{0,100}\bby\s+(?:(?:summer|spring|fall|winter)\s+)?(20\d{2})",
        normalized_text
    )

    for year in graduation_deadlines:
        if int(year) < 2029:
            return "Not Suitable - Education"

    graduation_context = re.findall(
        r".{0,100}(?:graduat|passing out|pass out).{0,150}",
        normalized_text
    )

    for sentence in graduation_context:
        years = [
            int(year)
            for year in re.findall(r"\b20\d{2}\b", sentence)
        ]

        if years and (
            2029 < min(years) or 2029 > max(years)
        ):
            return "Not Suitable - Education"

    # 5. Experience requirements

    number_words = {
        "one": 1,
        "two": 2,
        "three": 3,
        "four": 4,
        "five": 5,
        "six": 6,
        "seven": 7,
        "eight": 8,
        "nine": 9,
        "ten": 10
    }

    numeric_pattern = (
        r"\b(\d{1,2})\s*(?:\+|or more)?\s*years?\b"
        r"|\b(\d{1,2})\s*(?:-|to)\s*(\d{1,2})\+?\s*years?\b"
    )

    word_pattern = (
        r"\b(one|two|three|four|five|six|seven|eight|nine|ten)"
        r"\s*(?:\+|or more)?\s*years?\b"
    )

    soft_section_markers = [
        "you might thrive in this role",
        "you may be a great fit",
        "preferred qualifications",
        "preferred experience",
        "desired experience",
        "nice to have",
        "bonus qualifications",
        "bonus points",
        "ideally",
        "your background might look something like",
        "you'll thrive in this role if",
        "we'd love to hear from you if"
    ]

    hard_section_markers = [
        "minimum qualifications",
        "required qualifications",
        "basic qualifications",
        "requirements",
        "what you will need",
        "what you'll need",
        "you must have",
        "minimum requirements",
        "required experience"
    ]

    experience_context_words = [
        "experience",
        "engineering",
        "development",
        "industry",
        "professional",
        "research",
        "infrastructure",
        "software",
        "data science",
        "distributed systems",
        "individual contributor"
    ]

    def get_section_type(position):
        preceding_text = normalized_text[:position]

        last_soft = max(
            (
                preceding_text.rfind(marker)
                for marker in soft_section_markers
            ),
            default=-1
        )

        last_hard = max(
            (
                preceding_text.rfind(marker)
                for marker in hard_section_markers
            ),
            default=-1
        )

        if last_soft > last_hard:
            return "soft"

        return "hard"

    hard_experience_found = False

    # Check numeric experience requirements
    for match in re.finditer(
        numeric_pattern,
        normalized_text
    ):
        start_year = int(
            match.group(1) or match.group(2)
        )

        context = normalized_text[
            max(0, match.start() - 100):
            min(len(normalized_text), match.end() + 100)
        ]

        has_experience_context = any(
            word in context
            for word in experience_context_words
        )

        if not has_experience_context:
            continue

        if get_section_type(match.start()) == "soft":
            continue

        if start_year >= 1:
            hard_experience_found = True
            break

    # Check written-number experience requirements
    if not hard_experience_found:
        for match in re.finditer(
            word_pattern,
            normalized_text
        ):
            years = number_words[match.group(1)]

            context = normalized_text[
                max(0, match.start() - 100):
                min(len(normalized_text), match.end() + 100)
            ]

            has_experience_context = any(
                word in context
                for word in experience_context_words
            )

            if not has_experience_context:
                continue

            if get_section_type(match.start()) == "soft":
                continue

            if years >= 1:
                hard_experience_found = True
                break

    if hard_experience_found:
        return "Not Suitable - Experience"

    # Explicit seniority signal
    if (
        "senior individual contributor" in normalized_text
        and re.search(r"\b10\+?\s*years?\b", normalized_text)
    ):
        return "Not Suitable - Experience"

    # 6. Internship eligibility

    is_internship = (
        experience == "Internship"
        or "intern" in title
        or "internship" in employment_type
    )

    if is_internship and has_undergraduate:
        return "Possibly Suitable"

    if is_internship:
        return "Needs Review"

    # 7. Full-time or unspecified jobs
    return "Needs Review"


    

    
   

    

df["experience_category"] = df["title"].apply(
    classify_experience
)

df["student_eligibility"] = df.apply(
    classify_student_eligibility,
    axis=1
)
eligible_student_jobs = df[
    (df["location_category"] == "India-based") &
    (df["student_eligibility"].isin([
        "Suitable - Undergraduate",
        "Possibly Suitable"
    ]))
]

student_jobs = eligible_student_jobs[
    eligible_student_jobs["freshness_status"] == "Posted within 30 days"
].copy()

older_student_jobs = eligible_student_jobs[
    eligible_student_jobs["freshness_status"] == "Older than 30 days"
].copy()

student_jobs.to_csv("ml/student_opportunities.csv", index=False)
print("\n========== PAYMENT & DURATION CHECK ==========")

print(student_jobs[[
    "company_name",
    "title",
    "payment_status",
    "internship_duration"
]].to_string(index=False))

older_student_jobs.to_csv(
    "ml/older_student_opportunities.csv", index=False
)

print("\nRecent student opportunities:", len(student_jobs))
print("Older opportunities to review:", len(older_student_jobs))




# ==========================================
# 9. CAREER-RELEVANT INDIA JOBS
# ==========================================

career_jobs = df[
    (df["location_category"] == "India-based")
    & (df["freshness_status"] == "Posted within 30 days")
    & (
        df["career_category"].isin([
            "AI/ML",
            "Software Development",
            "Data"
        ])
    )
    & (
        df["experience_category"].isin([
            "Internship",
            "Entry-level",
            "Unspecified"
        ])
    )
].copy()


print("\n========== CAREER ROLE REPORT ==========")
print(df["career_category"].value_counts())

print("\n========== EXPERIENCE REPORT ==========")
print(df["experience_category"].value_counts())

print("\n========== ELIGIBILITY EVALUATION REPORT ==========")

print("\nEligibility category counts:")
print(df["student_eligibility"].value_counts())

print("\nEligibility percentages:")
print(
    (df["student_eligibility"].value_counts(normalize=True) * 100)
    .round(2)
    .astype(str) + "%"
)

print("\nRecent potentially suitable opportunities:")
recent_suitable = df[
    (df["freshness_status"] == "Posted within 30 days") &
    (df["student_eligibility"].isin([
        "Suitable - Undergraduate",
        "Possibly Suitable"
    ]))
]

print("Total:", len(recent_suitable))

print("\nOpportunities needing manual review:")
review_jobs = df[
    df["student_eligibility"] == "Needs Review"
]

print("Total:", len(review_jobs))


print("\n========== CAREER-RELEVANT INDIA JOBS ==========")
print("Total:", len(career_jobs))

print(
    career_jobs[
        ["title", "location", "career_category",
         "experience_category"]
    ].head(30).to_string(index=False)
)

career_jobs.to_csv(
    "ml/live_jobs_career_relevant.csv",
    index=False
)

print("\nSaved: ml/live_jobs_career_relevant.csv")

# ==========================================
# 7. SELECT INDIA + VERIFIED-ELIGIBILITY CANDIDATES
# ==========================================

eligible_candidates = df[
    df["location_category"].isin([
        "India-based",
        "International remote - India eligibility indicated"
    ])
].copy()

# Keep recent records for the next review.
recent_candidates = eligible_candidates[
    eligible_candidates["freshness_status"] == "Posted within 30 days"
].copy()

# ==========================================
# 8. SAVE RESULTS
# ==========================================

df.to_csv("ml/live_jobs_classified.csv", index=False)

recent_candidates.to_csv(
    "ml/live_jobs_india_candidates.csv",
    index=False
)

# ==========================================
# 9. REPORT
# ==========================================

print("\n========== LOCATION CLASSIFICATION ==========")
print(df["location_category"].value_counts())

print("\n========== FRESHNESS REPORT ==========")
print(df["freshness_status"].value_counts())

print("\nIndia + eligible remote candidates:")
print(len(eligible_candidates))

print("\nRecent India + eligible remote candidates:")
print(len(recent_candidates))

print("\n========== SAMPLE INDIA JOBS ==========")

print(
    recent_candidates[
        ["company_name", "title", "location",
         "workplace_type", "posted_date"]
    ].head(20).to_string(index=False)
)

print("\nSaved:")
print("1. ml/live_jobs_classified.csv")
print("2. ml/live_jobs_india_candidates.csv")
