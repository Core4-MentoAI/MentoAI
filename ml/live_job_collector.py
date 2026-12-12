
import requests
import pandas as pd

# ==========================================
# CAREERBRIDGE AI - LIVE JOB COLLECTOR
# ==========================================

jobs = []

def add_job(job):
    jobs.append(job)


# 1. GREENHOUSE
def fetch_greenhouse(board):
    print(f"\nFetching Greenhouse: {board}")

    url = (
        f"https://boards-api.greenhouse.io/v1/"
        f"boards/{board}/jobs?content=true"
    )

    try:
        response = requests.get(url, timeout=20)
        response.raise_for_status()

        data = response.json()

        for item in data.get("jobs", []):
            add_job({
                "job_id": str(item.get("id")),
                "company_name": board,
                "title": item.get("title"),
                "location": (
                    item.get("location") or {}
                ).get("name"),
                "description": item.get("content"),
                "employment_type": None,
                "workplace_type": None,
                "posted_date": item.get("updated_at"),
                "application_url": item.get("absolute_url"),
                "source": "Greenhouse"
            })

        print("Jobs fetched:", len(data.get("jobs", [])))

    except requests.RequestException as e:
        print("Greenhouse error:", e)


# 2. LEVER
def fetch_lever(board):
    print(f"\nFetching Lever: {board}")

    url = f"https://api.lever.co/v0/postings/{board}?mode=json"

    try:
        response = requests.get(url, timeout=20)
        response.raise_for_status()

        data = response.json()

        for item in data:
            categories = item.get("categories") or {}

            add_job({
                "job_id": str(item.get("id")),
                "company_name": board,
                "title": item.get("text"),
                "location": categories.get("location"),
                "description": item.get("descriptionPlain"),
                "employment_type": categories.get("commitment"),
                "workplace_type": item.get("workplaceType"),
                "posted_date": item.get("createdAt"),
                "application_url": item.get("applyUrl")
                    or item.get("hostedUrl"),
                "source": "Lever"
            })

        print("Jobs fetched:", len(data))

    except requests.RequestException as e:
        print("Lever error:", e)


# 3. ASHBY
def fetch_ashby(board):
    print(f"\nFetching Ashby: {board}")

    url = (
        "https://api.ashbyhq.com/posting-api/"
        f"job-board/{board}"
    )

    try:
        response = requests.get(url, timeout=20)
        response.raise_for_status()

        data = response.json()
        board_jobs = data.get("jobs", [])
        print("\nASHBY FIELD DIAGNOSTIC")

        if board_jobs:
            print("Available fields:", sorted (board_jobs[0].keys()))

            for job in board_jobs[:5]:
                print("\nTitle:", job.get("title"))
                print("Published:", job.get("publishedAt"))
                print("Workplace:", job.get("workplaceType"))
                print("Employment:", job.get("employmentType"))
                print("Remote:", job.get("isRemote"))

        for item in board_jobs:

            if item.get("isListed") is False:
                continue

            add_job({
                "job_id": str(item.get("jobUrl")),
                "company_name": board,
                "title": item.get("title"),
                "location": item.get("location"),
                "description": item.get("descriptionPlain"),
                "employment_type": item.get("employmentType"),
                "workplace_type": item.get("workplaceType"),
                "is_remote": item.get("isRemote"),
                "posted_date": item.get("publishedAt"),
                "application_url": item.get("applyUrl")
                    or item.get("jobUrl"),
                "source": "Ashby"
            })

        print("Jobs fetched:", len(board_jobs))

    except requests.RequestException as e:
        print("Ashby error:", e)



# ==========================================
# TEST COMPANY BOARDS
# ==========================================

# Existing companies
fetch_greenhouse("stripe")
fetch_lever("drivetrain")
fetch_ashby("openai")
fetch_greenhouse("groww")
fetch_lever("meesho")

# Additional India-relevant companies
fetch_greenhouse("hackerrank")
fetch_greenhouse("inmobi")
fetch_greenhouse("zenoti")
fetch_greenhouse("sigmoid")
fetch_greenhouse("netradyne")



# ==========================================
# SAVE NORMALIZED DATA
# ==========================================

df = pd.DataFrame(jobs)

if not df.empty:
    df = df.drop_duplicates(
        subset=["source", "job_id"]
    )

    df.to_csv("live_jobs_raw.csv", index=False)

    print("\n========== LIVE JOB REPORT ==========")
    print("Total jobs collected:", len(df))
    print("\nJobs by source:")
    print(df["source"].value_counts())

    print("\nAvailable columns:")
    print(df.columns.tolist())

    print("\nSample jobs:")
    print(df[["company_name", "title", "location"]].head(10))

    print("\nSaved successfully: live_jobs_raw.csv")

else:
    print("\nNo jobs collected. Check API responses.")

# ==========================================
# LIVE JOB DATA AUDIT
# ==========================================

print("\n========== DATA AUDIT ==========")

# 1. Missing values
print("\nMissing values:")
print(df.isnull().sum())

# 2. Unique locations
print("\nTop 30 job locations:")
print(df["location"].value_counts().head(30))

# 3. Workplace types
print("\nWorkplace types:")
print(df["workplace_type"].value_counts(dropna=False))

# 4. Employment types
print("\nEmployment types:")
print(df["employment_type"].value_counts(dropna=False))

# 5. Posting dates
print("\nSample posting dates:")
print(df["posted_date"].head(10))

# 6. India-related listings
india_jobs = df[
    df["location"].str.contains(
        r"india|bengaluru|bangalore|mumbai|"
        r"hyderabad|pune|delhi|gurugram|"
        r"noida|chennai",
        case=False,
        na=False
    )
]

print("\nIndia-related jobs:", len(india_jobs))

print(
    india_jobs[
        ["company_name", "title", "location"]
    ].head(20)
)
