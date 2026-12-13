"""Explainable, non-ML baselines used where deterministic behavior is safe."""
from app.integrations.ai.base import MatchInput, MatchOutput, MatchingProvider, RoadmapInput, RoadmapOutput, RoadmapProvider


class DeterministicMatchingProvider(MatchingProvider):
    def match(self, data: MatchInput) -> MatchOutput:
        student = {" ".join(x.casefold().split()): x for x in data.student_skills}
        matched = [required for required in data.required_skills if " ".join(required.casefold().split()) in student]
        missing = [required for required in data.required_skills if required not in matched]
        return MatchOutput(matched_skills=matched, missing_skills=missing, provider="deterministic_baseline")


class DeterministicRoadmapProvider(RoadmapProvider):
    def generate(self, data: RoadmapInput) -> RoadmapOutput:
        tasks = [f"Learn {skill} and build a small project demonstrating it" for skill in data.missing_skills]
        if not tasks:
            tasks = [f"Review current requirements for {data.target_role}"]
        return RoadmapOutput(tasks=tasks, provider="deterministic_baseline")
