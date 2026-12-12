
import pandas as pd

SOURCE_FILE = "ml/live_jobs_classified.csv"
REVIEW_FILE = "ml/manual_eligibility_review.csv"
OUTPUT_FILE = "ml/unseen_jobs_review.csv"

df = pd.read_csv(SOURCE_FILE)
reviewed_df = pd.read_csv(REVIEW_FILE)

# Exclude jobs already used in the original evaluation
reviewed_ids = set(reviewed_df["job_id"].astype(str))
df["job_id"] = df["job_id"].astype(str)

unseen = df[
    ~df["job_id"].isin(reviewed_ids)
    & df["career_category"].isin([
        "AI/ML",
        "Software Development",
        "Data"
    ])
].copy()

# Select a balanced sample from available predicted categories
samples = []

for category, group in unseen.groupby("student_eligibility"):
    selected = group.sample(
        n=min(8, len(group)),
        random_state=21
    )
    samples.append(selected)

if not samples:
    print("No unseen technical jobs available.")
    raise SystemExit

review_df = pd.concat(samples).drop_duplicates("job_id")

review_df = review_df[[
    "job_id",
    "company_name",
    "title",
    "location",
    "description",
    "career_category",
    "experience_category",
    "student_eligibility"
]].copy()

review_df.rename(
    columns={"student_eligibility": "predicted_eligibility"},
    inplace=True
)

review_df["actual_eligibility"] = ""

review_df.to_csv(OUTPUT_FILE, index=False)

print("\n========== UNSEEN JOB TEST SET ==========")
print("Total new jobs:", len(review_df))
print("\nPredicted category distribution:")
print(review_df["predicted_eligibility"].value_counts())
print("\nSaved:", OUTPUT_FILE)
