from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: str = Field(min_length=1, max_length=160)

    @field_validator("password")
    @classmethod
    def bcrypt_byte_limit(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=72)

    @field_validator("password")
    @classmethod
    def bcrypt_byte_limit(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes")
        return value


class UserView(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: EmailStr
    full_name: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProfileUpdate(BaseModel):
    institution: str | None = None
    branch: str | None = None
    academic_year: int | None = Field(default=None, ge=1, le=10)
    cgpa: float | None = Field(default=None, ge=0, le=10)
    bio: str | None = None
    interests: list[str] | None = None
    is_discoverable: bool | None = None


class SkillCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    proficiency: int | None = Field(default=None, ge=1, le=5)


class ProjectCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    url: str | None = Field(default=None, max_length=1000)
    skill_ids: list[str] = Field(default_factory=list)


class GoalCreate(BaseModel):
    target_role: str = Field(min_length=1, max_length=160)
    desired_skills: list[str] = Field(default_factory=list)


class TaskUpdate(BaseModel):
    status: str = Field(pattern="^(TODO|IN_PROGRESS|COMPLETED)$")


class TeamCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    project_description: str
    required_skills: list[str] = Field(default_factory=list)


class TeamMemberCreate(BaseModel):
    student_id: str
    role: str = "MEMBER"


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
