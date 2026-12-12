import pandas as pd
from pathlib import Path

# Get the project folder
BASE_DIR = Path(__file__).resolve().parent

# Dataset location
file_path = BASE_DIR / "data" / "linkedin_dataset" / "postings.csv"

# Read only the first 5 rows
df = pd.read_csv(file_path)

# Display column names
print("Columns in dataset:")
print(df.columns.tolist())

# Display first 5 rows
print("\nFirst 5 job postings:")
print(df.head())


print("\nSample Job Titles:")
print(df["title"])

print("\nSample Job Description:")
print(df["description"][0])

print("\nSkills Description:")
print(df["skills_desc"][0])


print("\nMissing values:")
print(df[["title", "description", "skills_desc"]].isnull().sum())


# Filter technology-related job postings
keywords = [
    "software engineer",
    "software developer",
    "web developer",
    "data analyst",
    "data scientist",
    "machine learning",
    "AI engineer",
    "ML engineer"
]

pattern = "|".join(keywords)

tech_jobs = df[df["title"].str.contains(
    pattern, case=False, na=False
)]

print("\nTechnology-related job titles:")
print(tech_jobs["title"].head(20))

print("\nTotal matching jobs:", len(tech_jobs))

tech_jobs.to_csv(
    BASE_DIR / "data" / "tech_jobs.csv",
    index=False
)

print("\nFiltered dataset saved successfully!")
