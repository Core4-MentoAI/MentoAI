import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


def new_id() -> str:
    return str(uuid.uuid4())


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


class Timestamped:
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False)


class User(Timestamped, Base):
    __tablename__ = "users"
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(160))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    student: Mapped["StudentProfile"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")


class StudentProfile(Timestamped, Base):
    __tablename__ = "student_profiles"
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    institution: Mapped[str | None] = mapped_column(String(200))
    branch: Mapped[str | None] = mapped_column(String(120))
    academic_year: Mapped[int | None] = mapped_column(Integer)
    cgpa: Mapped[float | None] = mapped_column(Float)
    bio: Mapped[str | None] = mapped_column(Text)
    interests: Mapped[list] = mapped_column(JSON, default=list)
    is_discoverable: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("false"), nullable=False)
    user: Mapped[User] = relationship(back_populates="student")


class Skill(Timestamped, Base):
    __tablename__ = "skills"
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    category: Mapped[str | None] = mapped_column(String(80))


class StudentSkill(Timestamped, Base):
    __tablename__ = "student_skills"
    __table_args__ = (UniqueConstraint("student_id", "skill_id", name="uq_student_skill"),)
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[str] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), index=True)
    proficiency: Mapped[int | None] = mapped_column(Integer)
    evidence_classification: Mapped[str] = mapped_column(String(30), default="SELF_DECLARED")
    verification_status: Mapped[str] = mapped_column(String(30), default="UNVERIFIED")
    skill: Mapped[Skill] = relationship()


class Project(Timestamped, Base):
    __tablename__ = "projects"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(String(1000))
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)


class Evidence(Timestamped, Base):
    __tablename__ = "skill_evidence"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[str | None] = mapped_column(ForeignKey("skills.id", ondelete="SET NULL"), index=True)
    project_id: Mapped[str | None] = mapped_column(ForeignKey("projects.id", ondelete="SET NULL"))
    evidence_type: Mapped[str] = mapped_column(String(30))
    verification_status: Mapped[str] = mapped_column(String(30), default="PENDING")
    provenance: Mapped[str] = mapped_column(String(100))
    source_url: Mapped[str | None] = mapped_column(String(1000))
    notes: Mapped[str | None] = mapped_column(Text)
    file_name: Mapped[str | None] = mapped_column(String(255))
    stored_path: Mapped[str | None] = mapped_column(String(1000))
    mime_type: Mapped[str | None] = mapped_column(String(120))
    byte_size: Mapped[int | None] = mapped_column(Integer)


class CareerGoal(Timestamped, Base):
    __tablename__ = "career_goals"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    target_role: Mapped[str] = mapped_column(String(160))
    desired_skills: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(30), default="ACTIVE")


class Roadmap(Timestamped, Base):
    __tablename__ = "roadmaps"
    goal_id: Mapped[str] = mapped_column(ForeignKey("career_goals.id", ondelete="CASCADE"), index=True)
    generation_source: Mapped[str] = mapped_column(String(40), default="DETERMINISTIC_BASELINE")


class RoadmapTask(Timestamped, Base):
    __tablename__ = "roadmap_tasks"
    roadmap_id: Mapped[str] = mapped_column(ForeignKey("roadmaps.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    skill_name: Mapped[str | None] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(30), default="TODO")
    order_index: Mapped[int] = mapped_column(Integer, default=0)


class Internship(Timestamped, Base):
    __tablename__ = "internships"
    __table_args__ = (UniqueConstraint("source_dataset", "source_job_id", name="uq_internship_source_job"),)
    title: Mapped[str] = mapped_column(String(200), index=True)
    organization: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text)
    location: Mapped[str | None] = mapped_column(String(160), index=True)
    duration_weeks: Mapped[int | None] = mapped_column(Integer)
    eligible_branches: Mapped[list] = mapped_column(JSON, default=list)
    min_academic_year: Mapped[int | None] = mapped_column(Integer)
    min_cgpa: Mapped[float | None] = mapped_column(Float)
    required_skills: Mapped[list] = mapped_column(JSON, default=list)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    source_dataset: Mapped[str] = mapped_column(String(80), default="curated", server_default=text("'curated'"), nullable=False)
    source_job_id: Mapped[str | None] = mapped_column(String(40), index=True)
    opportunity_type: Mapped[str] = mapped_column(String(20), default="INTERNSHIP", server_default=text("'INTERNSHIP'"), index=True, nullable=False)
    source_work_type: Mapped[str | None] = mapped_column(String(40))
    experience_level: Mapped[str | None] = mapped_column(String(40), index=True)
    source_experience_level: Mapped[str | None] = mapped_column(String(80))
    source_company_id: Mapped[str | None] = mapped_column(String(40))
    company_url: Mapped[str | None] = mapped_column(String(1000))
    company_description: Mapped[str | None] = mapped_column(Text)
    company_industries: Mapped[list | None] = mapped_column(JSON, default=list)
    company_specialities: Mapped[list | None] = mapped_column(JSON, default=list)
    company_employee_count: Mapped[int | None] = mapped_column(Integer)
    company_follower_count: Mapped[int | None] = mapped_column(Integer)
    industry_names: Mapped[list | None] = mapped_column(JSON, default=list)
    benefits: Mapped[list | None] = mapped_column(JSON, default=list)
    application_url: Mapped[str | None] = mapped_column(String(2000))
    job_posting_url: Mapped[str | None] = mapped_column(String(2000))
    salary_min: Mapped[float | None] = mapped_column(Float)
    salary_median: Mapped[float | None] = mapped_column(Float)
    salary_max: Mapped[float | None] = mapped_column(Float)
    salary_normalized_annual: Mapped[float | None] = mapped_column(Float)
    salary_currency: Mapped[str | None] = mapped_column(String(12))
    salary_pay_period: Mapped[str | None] = mapped_column(String(20))
    salary_compensation_type: Mapped[str | None] = mapped_column(String(40))
    listed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    original_listed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    closed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_historical: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("false"), index=True, nullable=False)


class InternshipSkill(Timestamped, Base):
    __tablename__ = "internship_skills"
    __table_args__ = (UniqueConstraint("internship_id", "skill_id", name="uq_internship_skill"),)
    internship_id: Mapped[str] = mapped_column(ForeignKey("internships.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[str] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), index=True)


class MatchResult(Timestamped, Base):
    __tablename__ = "opportunity_matches"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    internship_id: Mapped[str] = mapped_column(ForeignKey("internships.id", ondelete="CASCADE"), index=True)
    match_percentage: Mapped[float] = mapped_column(Float)
    eligibility_status: Mapped[str] = mapped_column(String(32))
    matching_skills: Mapped[list] = mapped_column(JSON, default=list)
    missing_skills: Mapped[list] = mapped_column(JSON, default=list)
    evidence_supported_skills: Mapped[list] = mapped_column(JSON, default=list)
    unverified_skills: Mapped[list] = mapped_column(JSON, default=list)
    explanation: Mapped[str] = mapped_column(Text)
    recommended_actions: Mapped[list] = mapped_column(JSON, default=list)


class Team(Timestamped, Base):
    __tablename__ = "teams"
    owner_student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(160))
    project_description: Mapped[str] = mapped_column(Text)
    required_skills: Mapped[list] = mapped_column(JSON, default=list)
    preferences: Mapped[dict] = mapped_column(JSON, default=dict)


class TeamMember(Timestamped, Base):
    __tablename__ = "team_members"
    __table_args__ = (UniqueConstraint("team_id", "student_id", name="uq_team_member"),)
    team_id: Mapped[str] = mapped_column(ForeignKey("teams.id", ondelete="CASCADE"), index=True)
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(80), default="MEMBER")


class TeamInvitation(Timestamped, Base):
    __tablename__ = "team_invitations"
    __table_args__ = (
        UniqueConstraint("team_id", "invitee_student_id", "status", name="uq_team_invitation_status"),
    )
    team_id: Mapped[str] = mapped_column(ForeignKey("teams.id", ondelete="CASCADE"), index=True)
    invitee_student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    invited_by_student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(80), default="MEMBER", nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="PENDING", server_default=text("'PENDING'"), nullable=False)


class LearningDocument(Timestamped, Base):
    __tablename__ = "documents"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    file_name: Mapped[str] = mapped_column(String(255))
    stored_path: Mapped[str] = mapped_column(String(1000))
    mime_type: Mapped[str] = mapped_column(String(120))
    byte_size: Mapped[int] = mapped_column(Integer)
    extracted_text: Mapped[str | None] = mapped_column(Text)


class Assessment(Timestamped, Base):
    __tablename__ = "assessments"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    skill_id: Mapped[str | None] = mapped_column(ForeignKey("skills.id", ondelete="SET NULL"))
    score: Mapped[float | None] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(30), default="COMPLETED")


class Recommendation(Timestamped, Base):
    __tablename__ = "recommendations"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    action_type: Mapped[str] = mapped_column(String(50))
    title: Mapped[str] = mapped_column(String(200))
    reason: Mapped[str] = mapped_column(Text)
    source_type: Mapped[str | None] = mapped_column(String(50))
    source_id: Mapped[str | None] = mapped_column(String(36))


class Application(Timestamped, Base):
    __tablename__ = "applications"
    student_id: Mapped[str] = mapped_column(ForeignKey("student_profiles.id", ondelete="CASCADE"), index=True)
    internship_id: Mapped[str] = mapped_column(ForeignKey("internships.id", ondelete="CASCADE"), index=True)
    status: Mapped[str] = mapped_column(String(30), default="DRAFT")
    __table_args__ = (UniqueConstraint("student_id", "internship_id", name="uq_student_application"),)
