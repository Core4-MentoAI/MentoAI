"""Add indexes for title and location opportunity searches."""
from alembic import op

revision = "0003_opportunity_search_indexes"
down_revision = "0002_linkedin_opportunities"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index("ix_internships_title", "internships", ["title"])
    op.create_index("ix_internships_location", "internships", ["location"])


def downgrade() -> None:
    op.drop_index("ix_internships_location", table_name="internships")
    op.drop_index("ix_internships_title", table_name="internships")
