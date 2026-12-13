from sqlalchemy.orm import Session
from app.integrations.ai.baseline import DeterministicMatchingProvider
from app.integrations.ai.base import MatchInput
from app.core.config import settings
from app.models.entities import (CareerGoal, Evidence, Internship, MatchResult, Roadmap, RoadmapTask,
                                 Skill, StudentProfile, StudentSkill)


def normalize(text: str) -> str:
    return " ".join(text.casefold().split())


def analyze_match(db: Session, student: StudentProfile, opportunity: Internship) -> dict:
    claims = (db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id)
              .filter(StudentSkill.student_id == student.id).all())
    by_name = {normalize(skill.name): (claim, skill.name) for claim, skill in claims}
    required = opportunity.required_skills or []
    overlap = DeterministicMatchingProvider().match(MatchInput(
        required_skills=required, student_skills=[skill.name for _, skill in claims]
    ))
    matched, missing = overlap.matched_skills, overlap.missing_skills
    verified = []
    unverified = []
    for name in matched:
        claim, canonical = by_name[normalize(name)]
        has_evidence = db.query(Evidence).filter(Evidence.student_id == student.id,
                Evidence.skill_id == claim.skill_id,
                Evidence.evidence_type.in_(["DOCUMENT_BACKED", "ASSESSMENT_BACKED", "PROJECT_BACKED"]),
                Evidence.verification_status != "REJECTED").first()
        (verified if has_evidence else unverified).append(canonical)
    evidence_names = {normalize(name) for name in verified}
    earned = sum(settings.matching_evidence_weight if normalize(name) in evidence_names else settings.matching_claim_weight
                 for name in matched)
    max_score = len(required) * settings.matching_evidence_weight
    score = round(100 * earned / max_score) if max_score > 0 else 0
    blockers, unknown = [], []
    if opportunity.eligible_branches:
        if student.branch is None: unknown.append("branch")
        elif not any(normalize(student.branch) == normalize(x) for x in opportunity.eligible_branches): blockers.append("branch")
    if opportunity.min_academic_year:
        if student.academic_year is None: unknown.append("academic year")
        elif student.academic_year < opportunity.min_academic_year: blockers.append("academic year")
    if opportunity.min_cgpa is not None:
        if student.cgpa is None: unknown.append("CGPA")
        elif student.cgpa < opportunity.min_cgpa: blockers.append("CGPA")
    status = "NOT_ELIGIBLE" if blockers else ("INSUFFICIENT_INFORMATION" if unknown else "ELIGIBLE")
    explanation = (f"Your profile supports {len(verified)} required skills with evidence; {len(unverified)} matched skills are unverified; "
                   f"{len(missing)} required skills are missing.")
    if blockers: explanation += " Eligibility requirement not met: " + ", ".join(blockers) + "."
    if unknown: explanation += " Eligibility needs review because profile information is missing: " + ", ".join(unknown) + "."
    actions = [f"Add evidence for {name}" for name in unverified] + [f"Build or learn {name}" for name in missing]
    if unknown: actions.append("Complete your profile eligibility details")
    return dict(match_percentage=score, eligibility_status=status, matching_skills=matched, missing_skills=missing,
                evidence_supported_skills=verified, unverified_skills=unverified, explanation=explanation,
                recommended_actions=actions)


def generate_roadmap(db: Session, goal: CareerGoal, student: StudentProfile) -> Roadmap:
    existing = {normalize(row[0]) for row in db.query(Skill.name).join(StudentSkill, StudentSkill.skill_id == Skill.id)
                .filter(StudentSkill.student_id == student.id).all()}
    roadmap = Roadmap(goal_id=goal.id, generation_source="DETERMINISTIC_BASELINE")
    db.add(roadmap)
    db.flush()
    desired = goal.desired_skills or []
    missing = [name for name in desired if normalize(name) not in existing]
    if not missing:
        missing = [f"Explore role requirements for {goal.target_role}"]
    for i, name in enumerate(missing):
        db.add(RoadmapTask(roadmap_id=roadmap.id, title=f"Develop {name}", skill_name=name,
                           description=f"Complete a learning activity and produce evidence related to {name}.", order_index=i))
    return roadmap
