import argparse
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.datasets.linkedin.profile import profile_dataset, render_markdown


def main() -> None:
    parser = argparse.ArgumentParser(description="Profile the LinkedIn postings CSV snapshot without modifying it.")
    parser.add_argument("--source", required=True, help="ZIP archive or extracted dataset directory")
    parser.add_argument("--output", default="data/reports/linkedin_dataset_profile.md")
    args = parser.parse_args()
    profile = profile_dataset(args.source)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(render_markdown(profile), encoding="utf-8")
    output.with_suffix(".json").write_text(json.dumps(profile, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"report": str(output), "rows": profile["files"]["postings.csv"]["rows"],
                      "exact_internships": profile["internships"]["exact_work_type_count"]}, indent=2))


if __name__ == "__main__":
    main()
