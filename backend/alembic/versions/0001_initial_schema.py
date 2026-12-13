"""Create normalized CareerBridge domain schema."""
from alembic import op
from sqlalchemy import MetaData
from app.database.session import Base
from app import models  # noqa: F401

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None

_POST_0001_COLUMNS = {
    "is_discoverable",
    "source_dataset", "source_job_id", "opportunity_type", "source_work_type", "experience_level",
    "source_experience_level", "source_company_id", "company_url", "company_description",
    "company_industries", "company_specialities", "company_employee_count", "company_follower_count",
    "industry_names", "benefits", "application_url", "job_posting_url", "salary_min", "salary_median",
    "salary_max", "salary_normalized_annual", "salary_currency", "salary_pay_period",
    "salary_compensation_type", "listed_at", "original_listed_at", "expires_at", "closed_at", "is_historical",
}
_POST_0001_INDEXES = {"ix_internships_title", "ix_internships_location"}


def _initial_metadata() -> MetaData:
    """Build the original schema without columns added by later model revisions."""
    metadata = MetaData()
    for source_table in Base.metadata.sorted_tables:
        if source_table.name in {"internship_skills", "team_invitations"}:
            continue
        table = source_table.to_metadata(metadata)
        for constraint in list(table.constraints):
            if any(column.name in _POST_0001_COLUMNS for column in constraint.columns):
                table.constraints.remove(constraint)
        for index in list(table.indexes):
            if index.name in _POST_0001_INDEXES or any(column.name in _POST_0001_COLUMNS for column in index.columns):
                table.indexes.remove(index)
        for name in _POST_0001_COLUMNS:
            if name in table.c:
                table._columns.remove(table.c[name])
    return metadata

def upgrade() -> None:
    _initial_metadata().create_all(bind=op.get_bind())

def downgrade() -> None:
    _initial_metadata().drop_all(bind=op.get_bind())
