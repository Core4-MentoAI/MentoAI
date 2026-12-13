"""Typed provider contracts. Concrete ML/LLM providers can be added without changing routes."""
from typing import Protocol
from pydantic import BaseModel, Field


class SkillExtractionInput(BaseModel):
    text: str


class SkillExtractionOutput(BaseModel):
    skills: list[str] = Field(default_factory=list)
    provider: str


class RoadmapInput(BaseModel):
    target_role: str
    missing_skills: list[str]


class RoadmapOutput(BaseModel):
    tasks: list[str]
    provider: str


class MatchInput(BaseModel):
    required_skills: list[str]
    student_skills: list[str]


class MatchOutput(BaseModel):
    matched_skills: list[str]
    missing_skills: list[str]
    provider: str


class DocumentQuestionInput(BaseModel):
    document_text: str
    question: str


class DocumentAnswerOutput(BaseModel):
    answer: str
    provider: str
    supported: bool


class SkillExtractionProvider(Protocol):
    def extract(self, data: SkillExtractionInput) -> SkillExtractionOutput: ...


class RoadmapProvider(Protocol):
    def generate(self, data: RoadmapInput) -> RoadmapOutput: ...


class MatchingProvider(Protocol):
    def match(self, data: MatchInput) -> MatchOutput: ...


class DocumentQAProvider(Protocol):
    def answer(self, data: DocumentQuestionInput) -> DocumentAnswerOutput: ...


class NextActionProvider(Protocol):
    def recommend(self, student_context: dict) -> list[dict]: ...
