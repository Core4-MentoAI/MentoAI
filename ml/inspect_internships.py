
import pandas as pd

df = pd.read_csv("ml/live_jobs_classified.csv")

internships = df[
    (df["experience_category"] == "Internship") &
    (df["location"].astype(str).str.contains(
        "India|Bengaluru", case=False, regex=True
    ))
]

for _, row in internships.iterrows():
    print("\n" + "=" * 80)
    print("Company:", row["company_name"])
    print("Title:", row["title"])
    print("Location:", row["location"])
    print("Description:")
    print(row["description"])

    input("\nPress Enter for the next job...")
