
import pandas as pd

SOURCE_FILE = "ml/live_jobs_classified.csv"

REVIEW_FILES = [
    "ml/manual_eligibility_review.csv",
    "ml/unseen_jobs_review.csv",
    "ml/fresh_validation_review.csv",
    "ml/independent_validation_review.csv"
]

OUTPUT_FILE = "ml/independent_validation_review.csv"

# Load current classified jobs
df = pd.read_csv(SOURCE_FILE)
df["job_id"] = df["job_id"].astype(str)

# Exclude every previously reviewed job
reviewed_ids = set()

for file in REVIEW_FILES:
    old = pd.read_csv(file)
    reviewed_ids.update(old["job_id"].dropna().astype(str))

fresh = df[
    (~df["job_id"].isin(reviewed_ids))
    & df["career_category"].isin([
        "AI/ML",
        "Software Development",
        "Data"
    ])
].copy()

# Select a new sample
sample = fresh.sample(
    n=min(50, len(fresh)),
    random_state=101
)

columns = [
    "job_id",
    "company_name",
    "title",
    "location",
    "description",
    "career_category",
    "experience_category",
    "student_eligibility"
]

review = sample[columns].copy()

review.rename(
    columns={
        "student_eligibility": "predicted_eligibility"
    },
    inplace=True
)

# Leave actual labels blank for manual review
review["actual_eligibility"] = ""

review.to_csv(OUTPUT_FILE, index=False)

print("Independent validation dataset created!")
print("Total new jobs:", len(review))
print("Previously reviewed jobs excluded:", len(reviewed_ids))
print("Saved:", OUTPUT_FILE)
