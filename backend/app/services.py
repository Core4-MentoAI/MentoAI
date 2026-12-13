from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.entities import (CareerGoal, Evidence, Internship, MatchResult, Roadmap, RoadmapTask,
                                 Skill, StudentProfile, StudentSkill)
from app.recommendation_engine import compare_skills, cosine_similarity, normalize_skill


def normalize(text: str) -> str:
    return " ".join(text.casefold().split())


def analyze_match(db: Session, student: StudentProfile, opportunity: Internship) -> dict:
    claims = (db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id)
              .filter(StudentSkill.student_id == student.id).all())
    by_name = {normalize_skill(skill.name): (claim, skill.name) for claim, skill in claims}
    required = opportunity.required_skills or []
    comparison = compare_skills([skill.name for _, skill in claims], required)
    matched, missing = comparison["matched_skills"], comparison["missing_skills"]
    verified = []
    unverified = []
    match_evidence = {}
    for match in comparison["matches"]:
        required_name = match["required_skill"]
        claim, canonical = by_name[normalize_skill(match["student_skill"])]
        has_evidence = db.query(Evidence).filter(Evidence.student_id == student.id,
                Evidence.skill_id == claim.skill_id,
                Evidence.evidence_type.in_(["DOCUMENT_BACKED", "ASSESSMENT_BACKED", "PROJECT_BACKED"]),
                Evidence.verification_status != "REJECTED").first()
        (verified if has_evidence else unverified).append(canonical)
        match_evidence[required_name] = bool(has_evidence)
    earned = sum(match["similarity"] * (settings.matching_evidence_weight if match_evidence.get(match["required_skill"])
                                         else settings.matching_claim_weight)
                 for match in comparison["matches"])
    max_score = len(required) * settings.matching_evidence_weight
    skill_score = earned / max_score if max_score > 0 else 0.0

    goals = db.query(CareerGoal).filter(CareerGoal.student_id == student.id, CareerGoal.status == "ACTIVE").all()
    interests = [str(value).strip() for value in (student.interests or []) if str(value).strip()]
    interests.extend(goal.target_role for goal in goals if goal.target_role)
    opportunity_context = " ".join([opportunity.title or "", opportunity.organization or ""]
                                    + list(opportunity.industry_names or [])
                                    + list(opportunity.company_industries or [])
                                    + list(opportunity.company_specialities or []))
    interest_score = max((cosine_similarity(value, opportunity_context) for value in interests), default=0.0)
    interest_weight = 0.10 if interests and opportunity_context.strip() else 0.0
    roadmap_statuses = [row[0] for row in db.query(RoadmapTask.status).join(Roadmap, RoadmapTask.roadmap_id == Roadmap.id)
                        .join(CareerGoal, Roadmap.goal_id == CareerGoal.id)
                        .filter(CareerGoal.student_id == student.id, CareerGoal.status == "ACTIVE").all()]
    roadmap_progress = (sum(status == "COMPLETED" for status in roadmap_statuses) / len(roadmap_statuses)
                        if roadmap_statuses else 0.0)
    roadmap_weight = 0.05 if roadmap_statuses else 0.0
    skill_weight = 1 - interest_weight - roadmap_weight
    score = round(100 * (skill_weight * skill_score + interest_weight * interest_score
                         + roadmap_weight * roadmap_progress))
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
    eligibility_factor = 0.0 if blockers else (0.85 if unknown else 1.0)
    recommendation_score = round(score * eligibility_factor)
    exact_count = len(comparison["exact_matches"])
    related_count = len(comparison["related_matches"])
    explanation = (f"Exact matches: {exact_count}; related skill matches: {related_count}; missing required skills: {len(missing)}. "
                   f"Evidence supports {len(verified)} matched profile skills; {len(unverified)} remain unverified. "
                   f"Interest relevance: {round(interest_score * 100)}%; completed roadmap tasks: {round(roadmap_progress * 100)}%. "
                   "Roadmap completion contributes readiness context only; it does not verify a skill.")
    if blockers: explanation += " Eligibility requirement not met: " + ", ".join(blockers) + "."
    if unknown: explanation += " Eligibility needs review because profile information is missing: " + ", ".join(unknown) + "."
    actions = [f"Add evidence for {name}" for name in dict.fromkeys(unverified)]
    actions.extend(f"Strengthen {item['required_skill']} using your related skill {item['student_skill']}" for item in comparison["related_matches"])
    actions.extend(f"Build or learn {name}" for name in missing)
    if unknown: actions.append("Complete your profile eligibility details")
    return dict(match_percentage=score, eligibility_status=status, matching_skills=matched, missing_skills=missing,
                evidence_supported_skills=verified, unverified_skills=unverified, explanation=explanation,
                recommended_actions=actions, related_matches=comparison["related_matches"],
                exact_matches=comparison["exact_matches"], matching_method=comparison["method"],
                interest_relevance=round(interest_score, 3),
                score_breakdown={"skill_and_evidence_score": round(skill_score * 100, 2),
                                 "interest_relevance": round(interest_score * 100, 2),
                                 "interest_weight": interest_weight,
                                 "completed_roadmap_progress": round(roadmap_progress * 100, 2),
                                 "roadmap_progress_weight": roadmap_weight,
                                 "eligibility_status": status,
                                 "eligibility_factor": eligibility_factor,
                                 "eligibility_adjusted_recommendation_score": recommendation_score},
                recommendation_score=recommendation_score)


def generate_roadmap(db: Session, goal: CareerGoal, student: StudentProfile) -> Roadmap:
    existing = [row[0] for row in db.query(Skill.name).join(StudentSkill, StudentSkill.skill_id == Skill.id)
                .filter(StudentSkill.student_id == student.id).all()]
    roadmap = Roadmap(goal_id=goal.id, generation_source="DETERMINISTIC_BASELINE")
    db.add(roadmap)
    db.flush()
    desired = goal.desired_skills or []
    comparison = compare_skills(existing, desired)
    missing = comparison["missing_skills"]
    related_by_target = {item["required_skill"]: item["student_skill"] for item in comparison["related_matches"]}
    task_skills = missing + list(related_by_target)
    if not task_skills:
        missing = [f"Explore role requirements for {goal.target_role}"]
        task_skills = missing
    for i, name in enumerate(task_skills):
        related_note = (f" Your related profile skill is {related_by_target[name]}; practice applying it to {name}."
                        if name in related_by_target else "")
        db.add(RoadmapTask(roadmap_id=roadmap.id, title=f"Develop {name}", skill_name=name,
                           description=f"Complete a learning activity and produce evidence related to {name}.{related_note}", order_index=i))
    return roadmap
