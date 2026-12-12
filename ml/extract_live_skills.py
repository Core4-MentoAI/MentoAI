
import pandas as pd
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "live_jobs_classified.csv"
OUTPUT_FILE = BASE_DIR / "live_jobs_with_skills.csv"

# Technical skills dictionary
SKILLS = [
    # Programming
    "python", "java", "javascript", "typescript", "c++", "c#",
    "sql", "r", "go", "golang", "ruby", "php", "kotlin", "swift",

    # AI / ML
    "machine learning", "deep learning", "artificial intelligence",
    "natural language processing", "nlp", "computer vision",
    "generative ai", "large language models", "llm", "rag",
    "tensorflow", "pytorch", "scikit-learn", "keras",
    "hugging face", "opencv", "neural networks",

    # Data
    "pandas", "numpy", "scipy", "data analysis",
    "data science", "data visualization", "statistics",
    "matplotlib", "seaborn", "power bi", "tableau",
    "excel", "spark", "pyspark", "hadoop",

    # Web development
    "html", "css", "react", "angular", "vue",
    "node.js", "express.js", "django", "flask",
    "fastapi", "spring boot", "rest api",

    # Databases
    "mysql", "postgresql", "mongodb", "redis",
    "oracle", "firebase", "elasticsearch",

    # Cloud and DevOps
    "aws", "azure", "google cloud", "docker",
    "kubernetes", "jenkins", "terraform",
    "git", "github", "linux", "ci/cd",

    # CS fundamentals
    "data structures", "algorithms",
    "object oriented programming", "oop",
    "software testing", "debugging",
    "system design", "cybersecurity"
]


def extract_skills(description):
    text = str(description).lower()
    found = []

    for skill in SKILLS:
        pattern = (
            r"(?<![a-z0-9])"
            + re.escape(skill)
            + r"(?![a-z0-9])"
        )

        if re.search(pattern, text):
            found.append(skill)

    return sorted(set(found))


# Load live jobs
df = pd.read_csv(INPUT_FILE)

# Extract skills only from relevant technical categories
target_categories = [
    "AI/ML",
    "Software Development",
    "Data"
]

df["extracted_skills"] = [[] for _ in range(len(df))]

mask = df["career_category"].isin(target_categories)

df.loc[mask, "extracted_skills"] = (
    df.loc[mask, "description_clean"].apply(extract_skills)
)

# Save results
df.to_csv(OUTPUT_FILE, index=False)

print("\n========== LIVE SKILL EXTRACTION REPORT ==========")

print("Total jobs:", len(df))
print("Technical jobs:", mask.sum())

print(
    "Jobs with detected skills:",
    df["extracted_skills"].apply(len).gt(0).sum()
)

print("\nSample extracted skills:")

print(
    df.loc[mask, [
        "company_name",
        "title",
        "career_category",
        "extracted_skills"
    ]].head(15).to_string(index=False)
)

print("\nSaved:", OUTPUT_FILE)
