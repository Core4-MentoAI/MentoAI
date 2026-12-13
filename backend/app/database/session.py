from sqlalchemy import create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    pass


def _engine_configuration(database_url: str) -> tuple[str, dict]:
    """Return SQLAlchemy URL/options with bounded pools and Neon TLS defaults."""
    url = make_url(database_url)
    options = {"pool_pre_ping": True}
    if url.get_backend_name() == "sqlite":
        options["connect_args"] = {"check_same_thread": False}
    elif url.get_backend_name() == "postgresql":
        options.update(pool_size=3, max_overflow=0, pool_timeout=15, pool_recycle=240)
        options["connect_args"] = {"connect_timeout": 10}
        if url.host and url.host.endswith(".neon.tech") and "sslmode" not in url.query:
            url = url.update_query_dict({"sslmode": "require"})
    return url.render_as_string(hide_password=False), options


_database_url, _engine_args = _engine_configuration(settings.resolved_database_url)
engine = create_engine(_database_url, **_engine_args)
if settings.resolved_database_url.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _enable_sqlite_foreign_keys(connection, _record) -> None:
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
