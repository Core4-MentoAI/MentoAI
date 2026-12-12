
import re
import pandas as pd
from pathlib import Path
from collections import Counter

# Project data path
BASE_DIR = Path(__file__).resolve().parent
file_path = BASE_DIR / "data" / "tech_jobs.csv"

# Load job dataset
df = pd.read_csv(file_path)


skills = [
    # Programming
    "Python", "Java", "C++", "C", "JavaScript",
    "SQL", "R",

    # AI and Machine Learning
    "Machine Learning", "Deep Learning",
    "Natural Language Processing", "Computer Vision",
    "TensorFlow", "PyTorch", "Scikit-learn",
    "Neural Networks", "Generative AI",

    # Data Science
    "Statistics", "Data Analysis", "Data Visualization",
    "Pandas", "NumPy", "Matplotlib", "Excel",
    "Power BI", "Tableau",

    # Software Development
    "HTML", "CSS", "React", "Node.js",
    "Flask", "Django", "REST API",
    "Data Structures", "Algorithms",

    # Tools and Technologies
    "AWS", "Azure", "Docker", "Kubernetes",
    "Git", "GitHub", "Linux", "MongoDB",
    "MySQL", "PostgreSQL"
]


print("Total job postings:", len(df))


# Extract skills from job descriptions
def extract_skills(description):
    if not isinstance(description, str):
        return []

    found_skills = []

    for skill in skills:
        pattern = r'(?<![A-Za-z0-9])' + re.escape(skill) + r'(?![A-Za-z0-9])'

        if re.search(pattern, description, re.IGNORECASE):
            found_skills.append(skill)

    return found_skills


# IMPORTANT: Create the extracted_skills column
df["extracted_skills"] = df["description"].apply(extract_skills)


# Save results
output_path = BASE_DIR / "data" / "jobs_with_skills.csv"
df.to_csv(output_path, index=False)

print("\nSkill extraction completed!")
print("Saved to:", output_path)


# Count frequently demanded skills
all_skills = []

for job_skills in df["extracted_skills"]:
    all_skills.extend(job_skills)

skill_counts = Counter(all_skills)

print("\nMost demanded skills:")
for skill, count in skill_counts.most_common(15):
    print(skill, ":", count)
