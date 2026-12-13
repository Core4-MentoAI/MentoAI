"""Copy recoverable application data from a local SQLite DB to an empty PostgreSQL DB.

The script intentionally requires an empty, migrated destination. It copies all
application records, curated opportunities, and historical opportunities
referenced by applications/match results. Other historical postings (including
unreferenced internships) are left in SQLite for a separate capacity-aware CSV
import.
"""
from __future__ import annotations

import argparse
from collections import Counter
from pathlib import Path
import sys

from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy import create_engine, event, func, inspect, insert, or_, select, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.pool import NullPool

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.core.config import settings  # noqa: E402
from app.database.session import Base, _engine_configuration  # noqa: E402
from app import models  # noqa: F401,E402
from app.models.entities import Application, Internship, InternshipSkill, MatchResult  # noqa: E402


def _migration_head(backend_dir: Path) -> str:
    config = Config(str(backend_dir / "alembic.ini"))
    config.set_main_option("script_location", str(backend_dir / "alembic"))
    head = ScriptDirectory.from_config(config).get_current_head()
    if not head:
        raise RuntimeError("Alembic has no migration head")
    return head


def _revision(connection) -> str | None:
    if "alembic_version" not in inspect(connection).get_table_names():
        return None
    row = connection.execute(text("SELECT version_num FROM alembic_version LIMIT 1")).first()
    return row[0] if row else None


def _referenced_internship_ids(source_connection) -> set[str]:
    ids: set[str] = set()
    for table in (Application.__table__, MatchResult.__table__):
        ids.update(row[0] for row in source_connection.execute(select(table.c.internship_id)).all())
    return ids


def _source_condition(table, referenced_ids: set[str]):
    if table.name == Internship.__tablename__:
        return or_(
            table.c.is_historical.is_(False),
            table.c.id.in_(referenced_ids) if referenced_ids else text("0=1"),
        )
    if table.name in {InternshipSkill.__tablename__, Application.__tablename__, MatchResult.__tablename__}:
        return table.c.internship_id.in_(referenced_ids) if referenced_ids else text("0=1")
    return None


def copy_recoverable_data(source_path: str | Path, destination_engine, *, batch_size: int = 100,
                          expected_revision: str | None = None) -> dict[str, int | str]:
    """Copy data into a fully migrated empty target; never update or delete target rows."""
    if batch_size < 1 or batch_size > 500:
        raise ValueError("batch_size must be between 1 and 500")
    source = Path(source_path).resolve()
    if not source.is_file():
        raise FileNotFoundError(f"SQLite source database was not found: {source}")

    source_url = URL.create("sqlite", database=str(source))
    source_engine = create_engine(source_url, poolclass=NullPool)
    @event.listens_for(source_engine, "connect")
    def _source_query_only(connection, _record) -> None:
        connection.execute("PRAGMA query_only=ON")
    stats: Counter[str] = Counter()
    try:
        source_inspector = inspect(source_engine)
        source_tables = set(source_inspector.get_table_names())
        required_tables = {table.name for table in Base.metadata.sorted_tables}
        missing = required_tables - source_tables
        if missing:
            raise RuntimeError(f"SQLite source is missing expected tables: {', '.join(sorted(missing))}")
        with source_engine.connect() as source_connection:
            source_revision = _revision(source_connection)
            if expected_revision and source_revision != expected_revision:
                raise RuntimeError(f"SQLite source revision {source_revision!r} does not match expected {expected_revision!r}")
            retained_references = _referenced_internship_ids(source_connection)
            internship_table = Internship.__table__
            selected_ids = {
                row[0] for row in source_connection.execute(
                    select(internship_table.c.id).where(_source_condition(internship_table, retained_references))
                ).all()
            }
            total_internships = source_connection.execute(
                select(func.count()).select_from(internship_table)
            ).scalar_one()

            target_inspector = inspect(destination_engine)
            target_tables = set(target_inspector.get_table_names())
            if not required_tables <= target_tables or "alembic_version" not in target_tables:
                raise RuntimeError("PostgreSQL destination is not fully migrated; run Alembic before copying data")
            with destination_engine.begin() as destination_connection:
                target_revision = _revision(destination_connection)
                if expected_revision and target_revision != expected_revision:
                    raise RuntimeError(f"PostgreSQL destination revision {target_revision!r} does not match expected {expected_revision!r}")
                for table in Base.metadata.sorted_tables:
                    count = destination_connection.execute(select(func.count()).select_from(table)).scalar_one()
                    if count:
                        raise RuntimeError(f"PostgreSQL target table {table.name!r} is not empty; stopping without writes")

                # One transaction makes the account and related-record copy all-or-nothing.
                for table in Base.metadata.sorted_tables:
                    condition = _source_condition(table, selected_ids)
                    statement = select(table)
                    if condition is not None:
                        statement = statement.where(condition)
                    copied = 0
                    result = source_connection.execution_options(stream_results=True).execute(statement)
                    while rows := result.fetchmany(batch_size):
                        destination_connection.execute(insert(table), [dict(row._mapping) for row in rows])
                        copied += len(rows)
                    result.close()
                    stats[f"copied:{table.name}"] = copied
                    source_count = source_connection.execute(select(func.count()).select_from(table)).scalar_one()
                    stats[f"source:{table.name}"] = int(source_count)
                    stats[f"skipped:{table.name}"] = max(int(source_count) - copied, 0)
            stats["copied_referenced_historical_opportunities"] = int(
                source_connection.execute(
                    select(func.count()).select_from(internship_table).where(
                        internship_table.c.id.in_(selected_ids),
                        internship_table.c.is_historical.is_(True),
                    )
                ).scalar_one()
            )
            stats["skipped_unreferenced_historical_opportunities"] = max(
                int(total_internships) - len(selected_ids), 0
            )
            stats["source_revision"] = source_revision or "unknown"
            stats["target_revision"] = target_revision or "unknown"
    finally:
        source_engine.dispose()
    return dict(stats)


def main() -> None:
    parser = argparse.ArgumentParser(description="Copy recoverable SQLite records to an empty migrated PostgreSQL database.")
    parser.add_argument("--source", required=True, help="Read-only source SQLite database path")
    parser.add_argument("--expected-database", required=True, help="Expected Neon database name; checked before any copy")
    parser.add_argument("--batch-size", type=int, default=100)
    parser.add_argument("--confirm-empty-target", action="store_true",
                        help="Required acknowledgement; the script also verifies every application table is empty")
    args = parser.parse_args()
    if not args.confirm_empty_target:
        parser.error("pass --confirm-empty-target after confirming the intended PostgreSQL target")
    if not settings.neon_database_url or not settings.neon_database_url.get_secret_value().strip():
        parser.error("NEON_DATABASE_URL must be configured; this tool will not target the existing Render DATABASE_URL")
    target_url = settings.resolved_database_url
    parsed_target = make_url(target_url)
    if parsed_target.get_backend_name() != "postgresql" or not parsed_target.host or not parsed_target.host.endswith(".neon.tech"):
        parser.error("NEON_DATABASE_URL must point to a Neon PostgreSQL host")
    if parsed_target.database != args.expected_database:
        parser.error("Configured Neon database name does not match --expected-database; no writes performed")
    backend_dir = Path(__file__).resolve().parents[1]
    head = _migration_head(backend_dir)
    normalized_url, options = _engine_configuration(target_url)
    options.update(pool_size=1, max_overflow=0)
    destination_engine = create_engine(normalized_url, **options)
    try:
        stats = copy_recoverable_data(args.source, destination_engine, batch_size=args.batch_size,
                                      expected_revision=head)
        for name, value in sorted(stats.items()):
            print(f"{name}={value}")
    finally:
        destination_engine.dispose()


if __name__ == "__main__":
    main()
