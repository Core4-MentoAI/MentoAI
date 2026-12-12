
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# Unseen test dataset
REVIEW_FILE = "ml/independent_validation_review.csv"

# Read manually reviewed jobs
df = pd.read_csv(REVIEW_FILE)

# Remove rows where actual labels are still blank
df = df.dropna(
    subset=["actual_eligibility", "predicted_eligibility"]
).copy()

# Remove empty strings as well
df = df[
    (df["actual_eligibility"].astype(str).str.strip() != "")
    & (df["predicted_eligibility"].astype(str).str.strip() != "")
].copy()

if df.empty:
    print("No completed manual reviews found.")
    raise SystemExit

# Actual labels and ML predictions


import re

def normalize_label(value):
    value = str(value).strip()
    value = re.sub(r"\s*-\s*", " - ", value)
    value = re.sub(r"\s+", " ", value)
    return value

y_true = df["actual_eligibility"].apply(normalize_label)
y_pred = df["predicted_eligibility"].apply(normalize_label)

# Evaluation labels
labels = sorted(set(y_true) | set(y_pred))

# Calculate performance
print("\n========== UNSEEN JOB EVALUATION ==========")
print("Total reviewed jobs:", len(df))

print("\nAccuracy:",
      round(accuracy_score(y_true, y_pred), 4))

print("\nClassification Report:")
print(
    classification_report(
        y_true,
        y_pred,
        labels=labels,
        zero_division=0
    )
)

print("\nConfusion Matrix:")
print(
    confusion_matrix(
        y_true,
        y_pred,
        labels=labels
    )
)

print("\nClass Labels:")
print(labels)

# Display incorrect predictions
mismatches = df[
    y_true.values != y_pred.values
].copy()

print("\n========== INCORRECT PREDICTIONS ==========")

for _, row in mismatches.iterrows():
    print("\nJob:", row["title"])
    print("Predicted:", row["predicted_eligibility"])
    print("Actual:", row["actual_eligibility"])
    print("Description:", str(row["description"])[:1000])
    print("-" * 60)


import re

print("\n========== EXPERIENCE REQUIREMENT DETAILS ==========")

for _, row in mismatches.iterrows():
    description = str(row["description"])

    print("\nJOB:", row["title"])

    patterns = [
        r".{0,120}\b\d+\s*(?:\+|-\s*\d+)?\s*years?.{0,150}",
        r".{0,120}\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\s+years?.{0,150}",
        r".{0,120}\b(?:senior|staff|lead|principal|director)\b.{0,150}"
    ]

    for pattern in patterns:
        matches = re.findall(pattern, description, flags=re.IGNORECASE)

        for match in matches:
            print("-", match.strip())
