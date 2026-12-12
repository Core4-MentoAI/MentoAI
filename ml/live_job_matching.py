
import pandas as pd
import ast

INPUT_FILE = "ml/live_jobs_with_skills.csv"


def parse_skills(value):
    try:
        if isinstance(value, list):
            return value

        if pd.isna(value):
            return []

        return ast.literal_eval(value)

    except (ValueError, SyntaxError, TypeError):
        return []


# Load live jobs
df = pd.read_csv(INPUT_FILE)

# Convert extracted skills into Python lists
df["extracted_skills"] = df["extracted_skills"].apply(
    parse_skills
)

# Get student skills
student_input = input(
    "\nEnter your skills separated by commas: "
)
skill_aliases = {
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "py": "python"
}

student_skills = {
    skill_aliases.get(skill.strip().lower(), skill.strip().lower())
    for skill in student_input.split(",")
    if skill.strip()
}


# Select career category
print("\nChoose your target career:")
print("1. AI/ML")
print("2. Software Development")
print("3. Data")
print("4. All technical roles")

choice = input("Enter choice (1-4): ")

role_mapping = {
    "1": ["AI/ML"],
    "2": ["Software Development"],
    "3": ["Data"],
    "4": ["AI/ML", "Software Development", "Data"]
}

selected_roles = role_mapping.get(choice)

if not selected_roles:
    print("Invalid choice.")
    raise SystemExit


print("\n========== FILTER DIAGNOSTICS ==========")

print("Total jobs:", len(df))

print("\nCareer categories:")
print(df["career_category"].value_counts(dropna=False))

print("\nLocation categories:")
print(df["location_category"].value_counts(dropna=False))

print("\nFreshness:")
print(df["freshness_status"].value_counts(dropna=False))

print("\nStudent eligibility:")
print(df["student_eligibility"].value_counts(dropna=False))

print("\nAI/ML jobs:")
print(len(df[df["career_category"] == "AI/ML"]))

print("\nAI/ML + India:")
print(len(df[
    (df["career_category"] == "AI/ML") &
    (df["location_category"] == "India-based")
]))

print("\nAI/ML + India + Recent:")
print(len(df[
    (df["career_category"] == "AI/ML") &
    (df["location_category"] == "India-based") &
    (df["freshness_status"] == "Posted within 30 days")
]))

print("\nAI/ML + India + Recent + Eligibility:")
print(len(df[
    (df["career_category"] == "AI/ML") &
    (df["location_category"] == "India-based") &
    (df["freshness_status"] == "Posted within 30 days") &
    (df["student_eligibility"].isin([
        "Suitable - Undergraduate",
        "Possibly Suitable"
    ]))
]))

print("\n========== AI/ML JOBS NEEDING REVIEW ==========")

review_jobs = df[
    (df["career_category"] == "AI/ML") &
    (df["location_category"] == "India-based") &
    (df["freshness_status"] == "Posted within 30 days")
]

print(review_jobs[[
    "company_name",
    "title",
    "experience_category",
    "student_eligibility",
    "payment_status",
    "internship_duration"
]].to_string(index=False))


jobs = df[
    (df["location_category"] == "India-based") &
    (df["freshness_status"] == "Posted within 30 days") &
    (df["student_eligibility"].isin([
        "Suitable - Undergraduate",
        "Possibly Suitable",
        "Needs Review"
    ])) &
    (df["experience_category"] != "Senior") &
    (df["career_category"].isin(selected_roles))
].copy()



# Calculate skill match
def calculate_match(job_skills):
    job_skills = {
        str(skill).lower().strip()
        for skill in job_skills
    }

    if not job_skills:
        return 0, [], []

    matched = sorted(student_skills & job_skills)
    missing = sorted(job_skills - student_skills)

    score = round(
        len(matched) / len(job_skills) * 100, 2
    )

    return score, matched, missing


results = []

for _, job in jobs.iterrows():
    score, matched, missing = calculate_match(
        job["extracted_skills"]
    )

    if matched:
        results.append({
            "company": job["company_name"],
            "title": job["title"],
            "career": job["career_category"],
            "eligibility_status": job["student_eligibility"],
            "match_score": score,
            "matched_skills": matched,
            "missing_skills": missing,
            "payment": job["payment_status"],
            "duration": job["internship_duration"],
            "application_url": job["application_url"]
        })



# ========== RECOMMENDATION RANKING ==========

for job in results:
    score = job["match_score"]

    # Reward verified paid opportunities
    if job["payment"] == "Paid":
        score += 10

    # Reward internship opportunities
    if "intern" in job["title"].lower():
        score += 15

    job["recommendation_score"] = round(min(score, 100), 2)

# Show potentially suitable jobs before jobs needing review
eligibility_priority = {
    "Suitable - Undergraduate": 1,
    "Possibly Suitable": 2,
    "Needs Review": 3
}

results = sorted(
    results,
    key=lambda x: (
        eligibility_priority.get(x["eligibility_status"], 4),
        -x["recommendation_score"]
    )
)





print("\n========== PERSONALIZED LIVE JOB MATCHES ==========")
print("Eligible jobs checked:", len(jobs))
print("Jobs with matching skills:", len(results))

for job in results[:10]:
    print("\nCompany:", job["company"])
    print("Role:", job["title"])
    print("Career:", job["career"])
    print("Skill Match:", str(job["match_score"]) + "%")
    print(
    "Recommendation Score:",
    str(job["recommendation_score"]) + "/100"
)
    print("Matched Skills:", job["matched_skills"])
    print("Skills to Learn:", job["missing_skills"])
    print("Eligibility Status:", job["eligibility_status"])
    print("Payment:", job["payment"])
    print("Duration:", job["duration"])
    print("Apply:", job["application_url"])


# ========== SKILL GAP ANALYSIS ==========

print("\n========== SKILL GAP ANALYSIS ==========")

all_missing_skills = []

for job in results:
    all_missing_skills.extend(job["missing_skills"])

skill_gaps = {}

for skill in all_missing_skills:
    skill_gaps[skill] = skill_gaps.get(skill, 0) + 1

ranked_gaps = sorted(
    skill_gaps.items(),
    key=lambda x: x[1],
    reverse=True
)

print("\nYour current skills:", sorted(student_skills))

if ranked_gaps:
    print("\nMost frequently required missing skills:")

    for skill, count in ranked_gaps[:10]:
        print(skill, "-> required by", count, "jobs")
else:
    print("No skill gaps found.")


