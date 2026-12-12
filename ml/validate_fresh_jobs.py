
import pandas as pd

SOURCE_FILE = "ml/live_jobs_classified.csv"
OLD_REVIEW = "ml/manual_eligibility_review.csv"
UNSEEN_REVIEW = "ml/unseen_jobs_review.csv"
OUTPUT_FILE = "ml/fresh_validation_review.csv"

df = pd.read_csv(SOURCE_FILE)
old = pd.read_csv(OLD_REVIEW)
unseen_review = pd.read_csv(UNSEEN_REVIEW)

# Exclude every previously reviewed job
reviewed_ids = set(old["job_id"].astype(str))
reviewed_ids.update(unseen_review["job_id"].astype(str))

df["job_id"] = df["job_id"].astype(str)

# Keep technical career roles only
fresh = df[
    (~df["job_id"].isin(reviewed_ids))
    & df["career_category"].isin([
        "AI/ML",
        "Software Development",
        "Data"
    ])
].copy()

# Select up to 50 new jobs
sample = fresh.sample(
    n=min(50, len(fresh)),
    random_state=42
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

review["actual_eligibility"] = ""

review.to_csv(OUTPUT_FILE, index=False)

print("Fresh validation dataset created!")
print("New jobs:", len(review))
print("Saved:", OUTPUT_FILE)
print("\nPredicted categories:")
print(review["predicted_eligibility"].value_counts())
