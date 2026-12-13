import argparse
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.datasets.linkedin.preprocess import preprocess_dataset
from app.datasets.linkedin.importer import import_cleaned_dataset


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean and import the LinkedIn historical job postings snapshot.")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--source", help="Read-only ZIP archive or extracted CSV directory; preprocess before import")
    source.add_argument("--cleaned-input", help="Previously preprocessed CLEAN_FIELDS CSV; skips preprocessing")
    parser.add_argument("--cleaned-output", default="data/processed/linkedin_opportunities.csv")
    parser.add_argument("--batch-size", type=int, default=500)
    parser.add_argument("--work-type", action="append", choices=["INTERNSHIP", "FULL_TIME", "PART_TIME", "CONTRACT", "OTHER"],
                        help="Import only these standardized categories. Repeat to select multiple categories; omit to import all.")
    parser.add_argument("--stats-output", default="data/reports/linkedin_import_stats.json")
    args = parser.parse_args()
    if args.source:
        cleaned_path = Path(args.cleaned_output)
        cleaning = preprocess_dataset(args.source, cleaned_path)
    else:
        cleaned_path = Path(args.cleaned_input)
        if not cleaned_path.is_file():
            parser.error(f"cleaned input does not exist: {cleaned_path}")
        cleaning = {"preprocessed_input": str(cleaned_path), "preprocessing_skipped": True}
    imported = import_cleaned_dataset(cleaned_path, batch_size=args.batch_size,
                                      opportunity_types=set(args.work_type) if args.work_type else None)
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
