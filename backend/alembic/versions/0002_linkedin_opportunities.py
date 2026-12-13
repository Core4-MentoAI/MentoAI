"""Add source-aware fields and normalized opportunity skills."""
from alembic import op
import sqlalchemy as sa

revision = "0002_linkedin_opportunities"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    columns = [
        sa.Column("source_dataset", sa.String(length=80), nullable=False, server_default="curated"),
        sa.Column("source_job_id", sa.String(length=40), nullable=True),
        sa.Column("opportunity_type", sa.String(length=20), nullable=False, server_default="INTERNSHIP"),
        sa.Column("source_work_type", sa.String(length=40), nullable=True),
        sa.Column("experience_level", sa.String(length=40), nullable=True),
        sa.Column("source_experience_level", sa.String(length=80), nullable=True),
        sa.Column("source_company_id", sa.String(length=40), nullable=True),
        sa.Column("company_url", sa.String(length=1000), nullable=True),
        sa.Column("company_description", sa.Text(), nullable=True),
        sa.Column("company_industries", sa.JSON(), nullable=True),
        sa.Column("company_specialities", sa.JSON(), nullable=True),
        sa.Column("company_employee_count", sa.Integer(), nullable=True),
        sa.Column("company_follower_count", sa.Integer(), nullable=True),
        sa.Column("industry_names", sa.JSON(), nullable=True),
        sa.Column("benefits", sa.JSON(), nullable=True),
        sa.Column("application_url", sa.String(length=2000), nullable=True),
        sa.Column("job_posting_url", sa.String(length=2000), nullable=True),
        sa.Column("salary_min", sa.Float(), nullable=True),
        sa.Column("salary_median", sa.Float(), nullable=True),
        sa.Column("salary_max", sa.Float(), nullable=True),
        sa.Column("salary_normalized_annual", sa.Float(), nullable=True),
        sa.Column("salary_currency", sa.String(length=12), nullable=True),
        sa.Column("salary_pay_period", sa.String(length=20), nullable=True),
        sa.Column("salary_compensation_type", sa.String(length=40), nullable=True),
        sa.Column("listed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("original_listed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("closed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("is_historical", sa.Boolean(), nullable=False, server_default=sa.false()),
    ]
    for column in columns:
        op.add_column("internships", column)
    with op.batch_alter_table("internships") as batch:
        batch.create_unique_constraint("uq_internship_source_job", ["source_dataset", "source_job_id"])
    for name, column in [
        ("ix_internships_source_job_id", "source_job_id"),
        ("ix_internships_opportunity_type", "opportunity_type"),
        ("ix_internships_experience_level", "experience_level"),
        ("ix_internships_listed_at", "listed_at"),
        ("ix_internships_is_historical", "is_historical"),
    ]:
        op.create_index(name, "internships", [column])
    op.create_table(
        "internship_skills",
        sa.Column("internship_id", sa.String(length=36), nullable=False),
        sa.Column("skill_id", sa.String(length=36), nullable=False),
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["internship_id"], ["internships.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["skill_id"], ["skills.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("internship_id", "skill_id", name="uq_internship_skill"),
    )
    op.create_index("ix_internship_skills_internship_id", "internship_skills", ["internship_id"])
    op.create_index("ix_internship_skills_skill_id", "internship_skills", ["skill_id"])


def downgrade() -> None:
    op.drop_index("ix_internship_skills_skill_id", table_name="internship_skills")
    op.drop_index("ix_internship_skills_internship_id", table_name="internship_skills")
    op.drop_table("internship_skills")
    for name in ["ix_internships_is_historical", "ix_internships_listed_at", "ix_internships_experience_level",
                 "ix_internships_opportunity_type", "ix_internships_source_job_id"]:
        op.drop_index(name, table_name="internships")
    with op.batch_alter_table("internships") as batch:
        batch.drop_constraint("uq_internship_source_job", type_="unique")
    for name in ["is_historical", "closed_at", "expires_at", "original_listed_at", "listed_at",
                 "salary_compensation_type", "salary_pay_period", "salary_currency", "salary_normalized_annual",
                 "salary_max", "salary_median", "salary_min", "job_posting_url", "application_url", "benefits",
                 "industry_names", "company_follower_count", "company_employee_count", "company_specialities",
                 "company_industries", "company_description", "company_url", "source_company_id",
                 "source_experience_level", "experience_level", "source_work_type", "opportunity_type",
                 "source_job_id", "source_dataset"]:
        op.drop_column("internships", name)
