"""Add discoverability privacy and consent-based team invitations."""
from alembic import op
import sqlalchemy as sa


revision = "0004_teamsync_privacy"
down_revision = "0003_opportunity_search_indexes"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "student_profiles",
        sa.Column("is_discoverable", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_table(
        "team_invitations",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("team_id", sa.String(length=36), nullable=False),
        sa.Column("invitee_student_id", sa.String(length=36), nullable=False),
        sa.Column("invited_by_student_id", sa.String(length=36), nullable=False),
        sa.Column("role", sa.String(length=80), nullable=False),
        sa.Column("status", sa.String(length=20), server_default="PENDING", nullable=False),
        sa.ForeignKeyConstraint(["team_id"], ["teams.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["invitee_student_id"], ["student_profiles.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["invited_by_student_id"], ["student_profiles.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("team_id", "invitee_student_id", "status", name="uq_team_invitation_status"),
    )
    op.create_index("ix_team_invitations_team_id", "team_invitations", ["team_id"])
    op.create_index("ix_team_invitations_invitee_student_id", "team_invitations", ["invitee_student_id"])
    op.create_index("ix_team_invitations_invited_by_student_id", "team_invitations", ["invited_by_student_id"])


def downgrade() -> None:
    op.drop_index("ix_team_invitations_invited_by_student_id", table_name="team_invitations")
    op.drop_index("ix_team_invitations_invitee_student_id", table_name="team_invitations")
    op.drop_index("ix_team_invitations_team_id", table_name="team_invitations")
    op.drop_table("team_invitations")
    op.drop_column("student_profiles", "is_discoverable")
