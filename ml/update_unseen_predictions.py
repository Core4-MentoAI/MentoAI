
import pandas as pd

SOURCE_FILE = "ml/live_jobs_classified.csv"
REVIEW_FILE = "ml/fresh_validation_review.csv"

# Load updated predictions and existing manual reviews
source = pd.read_csv(SOURCE_FILE)
review = pd.read_csv(REVIEW_FILE)

# Match job IDs safely
source["job_id"] = source["job_id"].astype(str)
review["job_id"] = review["job_id"].astype(str)

# Create a lookup of the latest predictions
prediction_map = (
    source.drop_duplicates("job_id")
    .set_index("job_id")["student_eligibility"]
)

# Update predictions only; preserve actual labels
review["predicted_eligibility"] = (
    review["job_id"].map(prediction_map)
    .fillna(review["predicted_eligibility"])
)

review.to_csv(REVIEW_FILE, index=False)
print("Updated fresh-validation predictions!")
print("Actual labels preserved:", review["actual_eligibility"].notna().sum())
print("\nNew prediction distribution:")
print(review["predicted_eligibility"].value_counts())
