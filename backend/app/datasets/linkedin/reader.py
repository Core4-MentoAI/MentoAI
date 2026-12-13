from contextlib import contextmanager
import csv
import io
from pathlib import Path
import zipfile


REQUIRED_FILES = (
    "postings.csv", "companies/companies.csv", "companies/company_industries.csv",
    "companies/company_specialities.csv", "companies/employee_counts.csv", "jobs/benefits.csv",
    "jobs/job_industries.csv", "jobs/job_skills.csv", "jobs/salaries.csv",
    "mappings/industries.csv", "mappings/skills.csv",
)


class DatasetFormatError(ValueError):
    """Raised when a source archive does not match the inspected dataset layout."""


class LinkedInDataset:
    def __init__(self, source: str | Path):
        self.source = Path(source)
        self._archive: zipfile.ZipFile | None = None
        self._members: set[str] | None = None
        if self.source.is_dir():
            missing = [name for name in REQUIRED_FILES if not (self.source / name).is_file()]
        elif self.source.is_file() and zipfile.is_zipfile(self.source):
            self._archive = zipfile.ZipFile(self.source)
            self._members = {info.filename for info in self._archive.infolist()}
            missing = [name for name in REQUIRED_FILES if name not in self._members]
        else:
            raise DatasetFormatError(f"Expected a directory or ZIP archive: {self.source}")
        if missing:
            self.close()
            raise DatasetFormatError("Dataset is missing required CSV files: " + ", ".join(missing))

    def close(self) -> None:
        if self._archive is not None:
            self._archive.close()
            self._archive = None

    def __enter__(self):
        return self

    def __exit__(self, *_exc):
        self.close()

    @contextmanager
    def csv(self, member: str):
        if member not in REQUIRED_FILES:
            raise DatasetFormatError(f"Unexpected dataset member requested: {member}")
        if self._archive is not None:
            raw_context = self._archive.open(member, "r")
        else:
            raw_context = (self.source / member).open("rb")
        with raw_context as raw:
            with io.TextIOWrapper(raw, encoding="utf-8-sig", errors="strict", newline="") as text:
                reader = csv.DictReader(text)
                if not reader.fieldnames:
                    raise DatasetFormatError(f"CSV has no header: {member}")
                yield reader
