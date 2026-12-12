from sentence_transformers import SentenceTransformer, util
import re
import pandas as pd
from pathlib import Path
import ast
# Load semantic similarity model
print("\nLoading semantic matching model...")

semantic_model = SentenceTransformer("all-MiniLM-L6-v2")

print("Semantic model loaded successfully!")
learning_roadmap = {
    "statistics": "Learn basic statistics",
    "data structures": "Practice DSA",
    "deep learning": "Learn neural networks",
    "data analysis": "Practice Pandas",
    "scikit-learn": "Learn machine learning with Scikit-learn",
    "algorithms": "Practice problem-solving",
    "java": "Learn Java fundamentals",
    "aws": "Learn cloud computing",
    "github": "Learn Git and GitHub",
    "data visualization": "Practice Matplotlib",
    "tableau": "Learn Tableau dashboards",
    "r": "Learn R programming",
    "react": "Learn React fundamentals"
}

# Locate the dataset
BASE_DIR = Path(__file__).resolve().parent
file_path = BASE_DIR / "data" / "jobs_with_skills.csv"

# Load jobs
df = pd.read_csv(file_path)

print("\n========== JOB FILTER DATA ==========")

print("\nAvailable columns:")
print(df.columns.tolist())

print("\nJob locations:")
print(df["location"].value_counts().head(15))

print("\nExperience levels:")
print(df["formatted_experience_level"].value_counts())

print("\nWork types:")
print(df["formatted_work_type"].value_counts())

print("\nRemote availability:")
print(df["remote_allowed"].value_counts(dropna=False))

print("=====================================")

df["extracted_skills"] = df["extracted_skills"].apply(ast.literal_eval)

print("Job dataset loaded successfully!")
print("Total jobs:", len(df))

print("\nSample jobs:")
print(df[["title", "extracted_skills"]].head())


# Get student skills
student_input = input(
    "\nEnter your skills (separated by commas): "
)
student_skills = [
    skill.strip().lower()
    for skill in student_input.split(",")
]

# Convert common abbreviations

skill_aliases = {
    # Programming
    "py": "python",
    "js": "javascript",
    "cpp": "c++",

    # AI and Machine Learning
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "dl": "deep learning",
    "nlp": "natural language processing",

    # Computer Science
    "ds": "data structures",
    "dsa": "data structures",
    "oop": "object oriented programming",

    # Data Science
    "eda": "data analysis",
    "powerbi": "power bi",

    # Tools
    "sklearn": "scikit-learn",
    "tf": "tensorflow",
    "k8s": "kubernetes"
}

def normalize_skill(skill):
    skill = str(skill).lower().strip()

    skill = skill_aliases.get(skill, skill)

    common_variants = {
        "scikit learn": "scikit-learn",
        "powerbi": "power bi",
        "ms excel": "excel",
        "object-oriented programming": "object oriented programming",
        "data structures and algorithms": "data structures"
    }

    return common_variants.get(skill, skill)

student_skills = list(dict.fromkeys(
    normalize_skill(skill)
    for skill in student_skills
    if skill.strip()
))

df["extracted_skills"] = df["extracted_skills"].apply(
    lambda skills: list(dict.fromkeys(
        normalize_skill(skill)
        for skill in skills
        if str(skill).strip()
    ))
)

print("\nYour skills:", student_skills)

# Prepare embeddings for all unique skills
all_job_skills = set()

for job_skills in df["extracted_skills"]:
    all_job_skills.update(
    skill.lower().strip()
    for skill in job_skills
)

all_skills = sorted(all_job_skills | set(student_skills))

skill_embeddings = semantic_model.encode(
    all_skills,
    convert_to_tensor=True
)

# Store embeddings for quick access
skill_embedding_map = {
    skill: skill_embeddings[i]
    for i, skill in enumerate(all_skills)
}

print("Skill embeddings prepared successfully!")


# Calculate semantic similarity between two skills
def calculate_semantic_similarity(skill1, skill2):

    embedding1 = semantic_model.encode(
        skill1,
        convert_to_tensor=True
    )

    embedding2 = semantic_model.encode(
        skill2,
        convert_to_tensor=True
    )

    similarity = util.cos_sim(embedding1, embedding2)

    return similarity.item()

# Calculate match percentage and identify skill gaps


# Hybrid job matching: exact + semantic similarity


def calculate_match(job_skills, student_skills):

    exact_matches = []
    related_matches = []
    missing = []

    for job_skill in job_skills:

        job_skill = job_skill.lower().strip()

        is_exact = False
        best_related_skill = None
        best_similarity = 0

        for student_skill in student_skills:

            student_skill = student_skill.lower().strip()

            if job_skill == student_skill:
                is_exact = True
                break

            similarity = util.cos_sim(
                skill_embedding_map[job_skill],
                skill_embedding_map[student_skill]
            ).item()

            if similarity > best_similarity:
                best_similarity = similarity
                best_related_skill = student_skill

        if is_exact:
            exact_matches.append(job_skill)

        elif best_similarity >= 0.70:
            related_matches.append(
                (job_skill, best_related_skill, round(best_similarity, 3))
            )

        else:
            missing.append(job_skill)

    if len(job_skills) == 0:
        return pd.Series([0, [], [], []])

    # Exact match = 1 point
    # Semantic match = similarity score
    total_score = len(exact_matches)

    total_score += sum(
        similarity for _, _, similarity in related_matches
    )

    percentage = (total_score / len(job_skills)) * 100

    return pd.Series([
        round(percentage, 2),
        exact_matches,
        related_matches,
        missing
    ])




df[[
    "match_percentage",
    "matched_skills",
    "related_matches",
    "missing_skills"
]] = df["extracted_skills"].apply(
    lambda x: calculate_match(x, student_skills)
)

df["matched_count"] = df["matched_skills"].apply(len)


# Keep jobs with at least 3 detected skills

# ==========================================
# JOB PREFERENCE FILTERING
# ==========================================

print("\n========== JOB PREFERENCES ==========")

# Experience filter
print("\nChoose experience level:")
print("1. Internship + Entry level + Associate")
print("2. Internship only")
print("3. All experience levels")

experience_choice = input("Enter choice (1/2/3): ").strip()

# Work type filter
print("\nChoose job type:")
print("1. Full-time")
print("2. Internship")
print("3. Part-time")
print("4. All job types")

work_choice = input("Enter choice (1/2/3/4): ").strip()

# Remote preference
print("\nChoose work preference:")
print("1. Remote-eligible jobs")
print("2. All jobs")

remote_choice = input("Enter choice (1/2): ").strip()

# Start with a copy of the dataset
filtered_jobs = df.copy()

# Experience filtering
if experience_choice == "1":
    filtered_jobs = filtered_jobs[
        filtered_jobs["formatted_experience_level"].isin(
            ["Internship", "Entry level", "Associate"]
        )
    ]

elif experience_choice == "2":
    filtered_jobs = filtered_jobs[
        filtered_jobs["formatted_experience_level"] == "Internship"
    ]

elif experience_choice != "3":
    print("Invalid choice. Using all experience levels.")

# Work type filtering
work_types = {
    "1": "Full-time",
    "2": "Internship",
    "3": "Part-time"
}

if work_choice in work_types:
    filtered_jobs = filtered_jobs[
        filtered_jobs["formatted_work_type"] == work_types[work_choice]
    ]

elif work_choice != "4":
    print("Invalid choice. Using all job types.")

# Remote eligibility filtering
if remote_choice == "1":
    filtered_jobs = filtered_jobs[
        filtered_jobs["remote_allowed"] == 1
    ]

elif remote_choice != "2":
    print("Invalid choice. Using all work arrangements.")

# Keep relevant jobs with detected skills
top_jobs = filtered_jobs[
    (filtered_jobs["matched_count"] > 0) &
    (filtered_jobs["extracted_skills"].apply(len) >= 3)
].copy()

# Rank jobs by match percentage
top_jobs = top_jobs.sort_values(
    by=["match_percentage", "matched_count"],
    ascending=False
)

print("\nJobs available after filtering:", len(top_jobs))

# ==========================================


# Rank by number of matched skills first
top_jobs = top_jobs.sort_values(
    by=["match_percentage", "matched_count"],
    ascending=False
)

print("\nTop 10 Matching Jobs:")

print(
    top_jobs[[
        "title",
        "company_name",
        "location",
        "formatted_experience_level",
        "match_percentage",
        "matched_skills",
        "missing_skills",
        "job_posting_url",
        "application_url"
    ]].head(10).to_string(index=False)
)


print("\nAvailable Experience Levels:")
print(df["formatted_experience_level"].value_counts(dropna=False))


if not top_jobs.empty:

    best_job = top_jobs.iloc[0]

    print("\n========== CAREERBRIDGE AI RECOMMENDATION ==========")
    print("\nBest Matching Job:", best_job["title"])
    print("Match Percentage:", best_job["match_percentage"], "%")
    print("Matched Skills:", best_job["matched_skills"])
    print("Related Skills:", best_job["related_matches"])
    print("Skills to Improve:", best_job["missing_skills"])
    print("====================================================")

    print("\n========== YOUR SKILL GAP ROADMAP ==========")

    missing_skills = best_job["missing_skills"]

    if missing_skills:
        for skill in missing_skills:
            suggestion = learning_roadmap.get(
                skill,
                f"Explore courses and practice projects for {skill}"
            )
            print(f"{skill.title()} -> {suggestion}")
    else:
        print("No detected skill gaps for this job!")

    print("============================================")

else:
    print("\nNo matching jobs found. Try adding more skills.")

print("============================================")

# Load available career roles
roles_path = BASE_DIR / "data" / "career_roles.csv"
roles_df = pd.read_csv(roles_path)

print("\n========== AVAILABLE CAREER GOALS ==========")

for role in roles_df["role"]:
    print("-", role)

career_goal = input("\nEnter your career goal: ").strip()

print("\nYour Career Goal:", career_goal)
# Find required skills for selected career
selected_role = roles_df[
    roles_df["role"].str.lower() == career_goal.lower()
]

if not selected_role.empty:

    required_skills = [
        skill.strip().lower()
        for skill in selected_role.iloc[0]["required_skills"].split(",")
    ]

    normalized_required = [
        skill_aliases.get(skill, skill)
        for skill in required_skills
    ]

    matched_goal_skills = (
        set(student_skills) & set(normalized_required)
    )

    missing_goal_skills = (
        set(normalized_required) - set(student_skills)
    )

    print("\n========== CAREER SKILL GAP ANALYSIS ==========")

    print("\nCareer Goal:", career_goal)
    print("Skills You Already Have:", sorted(matched_goal_skills))
    print("Skills You Need to Learn:", sorted(missing_goal_skills))

    print("\nYour Learning Roadmap:")

    for skill in sorted(missing_goal_skills):
        suggestion = learning_roadmap.get(
            skill,
            f"Learn and practice {skill}"
        )
        print("-", skill.title(), ":", suggestion)

    print("===============================================")

else:
    print("Career goal not found. Please enter a valid career goal.")


# ==========================================
# DATA QUALITY CHECK
# ==========================================

print("\n========== DATA QUALITY REPORT ==========")

print("\nTotal records:", len(df))

print("\nMissing values:")
print(df.isnull().sum())

print("\nDuplicate job IDs:")
print(df["job_id"].duplicated().sum())

print("\nJob posting dates (sample):")
print(df["listed_time"].head(10))

print("\nExpiry dates (sample):")
print(df["expiry"].head(10))

print("\nClosed dates (sample):")
print(df["closed_time"].head(10))

print("\nJobs with missing skills:")
print(df["extracted_skills"].apply(len).eq(0).sum())

print("\n==========================================")


# ==========================================
# JOB FRESHNESS ANALYSIS
# ==========================================

print("\n========== JOB FRESHNESS REPORT ==========")

date_df = df.copy()

# Convert Unix timestamps (milliseconds) into dates
date_df["listed_date"] = pd.to_datetime(
    date_df["listed_time"],
    unit="ms",
    errors="coerce",
    utc=True
)

date_df["expiry_date"] = pd.to_datetime(
    date_df["expiry"],
    unit="ms",
    errors="coerce",
    utc=True
)

date_df["closed_date"] = pd.to_datetime(
    date_df["closed_time"],
    unit="ms",
    errors="coerce",
    utc=True
)

today = pd.Timestamp.now(tz="UTC")

print("\nCurrent date:", today.date())

print("\nOldest job posting:",
      date_df["listed_date"].min())

print("\nNewest job posting:",
      date_df["listed_date"].max())

print("\nJobs with expired expiry dates:",
      (date_df["expiry_date"] < today).sum())

print("\nJobs with closed dates:",
      date_df["closed_date"].notna().sum())

print("\nJobs with future expiry dates:",
      (date_df["expiry_date"] >= today).sum())

print("\n==========================================")
