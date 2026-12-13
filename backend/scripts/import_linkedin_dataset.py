import argparse
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.datasets.linkedin.preprocess import preprocess_dataset
from app.datasets.linkedin.importer import import_cleaned_dataset


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean and import the LinkedIn historical job postings snapshot.")
    parser.add_argument("--source", required=True, help="Read-only ZIP archive or extracted CSV directory")
    parser.add_argument("--cleaned-output", default="data/processed/linkedin_opportunities.csv")
    parser.add_argument("--batch-size", type=int, default=1000)
    parser.add_argument("--stats-output", default="data/reports/linkedin_import_stats.json")
    args = parser.parse_args()
    cleaning = preprocess_dataset(args.source, args.cleaned_output)
    imported = import_cleaned_dataset(args.cleaned_output, batch_size=args.batch_size)
    stats_path = Path(args.stats_output)
    stats_path.parent.mkdir(parents=True, exist_ok=True)
    previous = json.loads(stats_path.read_text(encoding="utf-8")) if stats_path.exists() else {}
    first_import = previous.get("first_database_import")
    if first_import is None:
        prior_import = previous.get("database_import")
        first_import = prior_import if prior_import and prior_import.get("imported", 0) else None
    if first_import is None and imported.get("imported", 0):
        first_import = imported
    stats = {"preprocessing": cleaning, "database_import": imported, "first_database_import": first_import}
    stats_path.write_text(json.dumps(stats, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(stats, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
