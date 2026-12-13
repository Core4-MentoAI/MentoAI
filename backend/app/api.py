from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.dependencies import current_student, current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.file_security import display_filename, student_storage_path, validate_upload
from app.integrations.ml.skill_extraction import extract_document_text, extract_skills
from app.integrations.ai.gemini import (GeminiNotConfigured, GeminiQuotaExceeded, GeminiUserRateLimited,
                                        GeminiUnavailable, generate_text, is_gemini_available)
from app.recommendation_engine import compare_skills, cosine_similarity, normalize_skill
from app.database.dependencies import get_db
from app.models.entities import (CareerGoal, Evidence, Internship, LearningDocument, MatchResult, Project, Roadmap,
                                 InternshipSkill, RoadmapTask, Skill, StudentProfile, StudentSkill, Team, TeamInvitation,
                                 TeamMember, User)
from app.schemas import (AskRequest, GoalCreate, LoginRequest, ProfileUpdate, ProjectCreate, RegisterRequest, SkillCreate,
                         TaskUpdate, TeamCreate, TeamMemberCreate, TokenResponse)
from app.services import analyze_match, generate_roadmap

router = APIRouter()


def _ai_text(user_id: str, purpose: str, context: str) -> str | None:
    """Return None only for the explicit disabled/unconfigured baseline mode."""
    try:
        return generate_text(user_id, purpose, context)
    except GeminiNotConfigured:
        return None
    except GeminiUserRateLimited as exc:
        raise HTTPException(429, str(exc), headers={"Retry-After": "3600"}) from None
    except GeminiQuotaExceeded as exc:
        raise HTTPException(429, str(exc)) from None
    except GeminiUnavailable as exc:
        raise HTTPException(503, str(exc), headers={"Retry-After": "30"}) from None


def _literal_contains(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


@router.post("/auth/register", response_model=TokenResponse, status_code=201)
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    email = str(data.email).lower()
    if db.query(User).filter_by(email=email).first(): raise HTTPException(409, "An account with this email already exists")
    user = User(email=email, full_name=data.full_name.strip(), password_hash=hash_password(data.password))
    db.add(user)
    try:
        db.flush()
        db.add(StudentProfile(user_id=user.id))
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "An account with this email already exists") from exc
    return TokenResponse(access_token=create_access_token(user.id))


@router.post("/auth/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(email=str(data.email).lower()).first()
    if not user or not verify_password(data.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    return TokenResponse(access_token=create_access_token(user.id))


@router.get("/auth/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "email": user.email, "full_name": user.full_name}


@router.get("/students/me")
def get_profile(user: User = Depends(current_user), student: StudentProfile = Depends(current_student)):
    return {"id": student.id, "full_name": user.full_name, "email": user.email, "institution": student.institution,
            "branch": student.branch, "academic_year": student.academic_year, "cgpa": student.cgpa,
            "bio": student.bio, "interests": student.interests, "is_discoverable": student.is_discoverable}


@router.put("/students/me")
def update_profile(data: ProfileUpdate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    for key, value in data.model_dump(exclude_unset=True).items(): setattr(student, key, value)
    db.commit(); db.refresh(student)
    return {"id": student.id, **data.model_dump(exclude_unset=True)}


@router.get("/students/me/dashboard")
def dashboard(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    return {"skills_count": db.query(StudentSkill).filter_by(student_id=student.id).count(),
            "evidence_count": db.query(Evidence).filter_by(student_id=student.id).count(),
            "active_goals": db.query(CareerGoal).filter_by(student_id=student.id, status="ACTIVE").count(),
            "recent_matches": db.query(MatchResult).filter_by(student_id=student.id).count()}


@router.get("/skills")
def list_skills(db: Session = Depends(get_db)):
    return [{"id": x.id, "name": x.name, "category": x.category} for x in db.query(Skill).order_by(Skill.name).all()]


@router.get("/students/me/skills")
def my_skills(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    rows = db.query(StudentSkill, Skill).join(Skill, Skill.id == StudentSkill.skill_id).filter(StudentSkill.student_id == student.id).all()
    return [{"id": c.id, "skill_id": s.id, "name": s.name, "proficiency": c.proficiency, "evidence_classification": c.evidence_classification,
             "verification_status": c.verification_status} for c, s in rows]


@router.post("/students/me/projects", status_code=201)
def create_project(data: ProjectCreate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    for skill_id in data.skill_ids:
        if not db.get(Skill, skill_id): raise HTTPException(404, "One or more skills were not found")
    project = Project(student_id=student.id, title=data.title.strip(), description=data.description, url=data.url)
    db.add(project); db.flush()
    for skill_id in data.skill_ids:
        claim = db.query(StudentSkill).filter_by(student_id=student.id, skill_id=skill_id).first()
        if not claim:
            claim = StudentSkill(student_id=student.id, skill_id=skill_id, evidence_classification="PROJECT_BACKED", verification_status="UNVERIFIED")
            db.add(claim)
        else:
            claim.evidence_classification = "PROJECT_BACKED"
        db.add(Evidence(student_id=student.id, skill_id=skill_id, project_id=project.id,
                        evidence_type="PROJECT_BACKED", verification_status="PENDING", provenance="student_project"))
    db.commit()
    return {"id": project.id, "title": project.title, "url": project.url,
            "evidence_created": len(data.skill_ids), "verification_status": "PENDING"}


@router.get("/students/me/projects")
def list_projects(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    return [{"id": p.id, "title": p.title, "description": p.description, "url": p.url, "is_demo": p.is_demo}
            for p in db.query(Project).filter_by(student_id=student.id).all()]


@router.post("/students/me/skills", status_code=201)
def add_skill(data: SkillCreate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    skill = db.query(Skill).filter(Skill.name.ilike(data.name.strip())).first()
    if not skill: skill = Skill(name=data.name.strip()); db.add(skill); db.flush()
    claim = db.query(StudentSkill).filter_by(student_id=student.id, skill_id=skill.id).first()
    if claim: raise HTTPException(409, "Skill is already on your profile")
    claim = StudentSkill(student_id=student.id, skill_id=skill.id, proficiency=data.proficiency)
    db.add(claim); db.commit(); return {"id": claim.id, "name": skill.name, "evidence_classification": "SELF_DECLARED", "verification_status": "UNVERIFIED"}


@router.post("/evidence/upload", status_code=201)
async def upload_evidence(file: UploadFile = File(...), skill_id: str | None = None,
                          source_url: str | None = None, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    if skill_id and not db.get(Skill, skill_id): raise HTTPException(404, "Skill not found")
    content = await file.read(settings.max_upload_bytes + 1)
    extension = validate_upload(content, file.content_type, file.filename)
    extracted_text = extract_document_text(content, extension)
    skill_suggestions = extract_skills(extracted_text)
    safe_name = display_filename(file.filename)
    stored = student_storage_path(student.id, extension)
    stored.write_bytes(content)
    if skill_id:
        claim = db.query(StudentSkill).filter_by(student_id=student.id, skill_id=skill_id).first()
        if not claim:
            claim = StudentSkill(student_id=student.id, skill_id=skill_id, evidence_classification="DOCUMENT_BACKED", verification_status="UNVERIFIED")
            db.add(claim)
        else:
            claim.evidence_classification = "DOCUMENT_BACKED"
    evidence = Evidence(student_id=student.id, skill_id=skill_id, evidence_type="DOCUMENT_BACKED", provenance="student_upload",
                        source_url=source_url, verification_status="PENDING", file_name=safe_name, stored_path=str(stored),
                        mime_type=file.content_type, byte_size=len(content))
    db.add(evidence)
    try:
        db.commit()
    except Exception:
        db.rollback()
        stored.unlink(missing_ok=True)
        raise
    return {"id": evidence.id, "evidence_type": evidence.evidence_type, "verification_status": evidence.verification_status,
            "skill_suggestions": skill_suggestions, "skill_text_extracted": extracted_text is not None,
            "skill_extraction_method": "dictionary_pattern_matching"}


@router.get("/students/me/evidence")
def list_evidence(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    return [{"id": e.id, "skill_id": e.skill_id, "evidence_type": e.evidence_type, "verification_status": e.verification_status,
             "file_name": e.file_name, "created_at": e.created_at} for e in db.query(Evidence).filter_by(student_id=student.id).all()]


@router.get("/evidence/{evidence_id}")
def get_evidence(evidence_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    e = db.query(Evidence).filter_by(id=evidence_id, student_id=student.id).first()
    if not e: raise HTTPException(404, "Evidence not found")
    return {"id": e.id, "skill_id": e.skill_id, "evidence_type": e.evidence_type, "verification_status": e.verification_status,
            "provenance": e.provenance, "source_url": e.source_url, "file_name": e.file_name, "created_at": e.created_at}


@router.post("/career/goals", status_code=201)
def create_goal(data: GoalCreate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goal = CareerGoal(student_id=student.id, target_role=data.target_role.strip(), desired_skills=data.desired_skills)
    db.add(goal); db.commit(); return {"id": goal.id, "target_role": goal.target_role, "desired_skills": goal.desired_skills}


@router.get("/career/goals")
def goals(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    return [{"id": g.id, "target_role": g.target_role, "desired_skills": g.desired_skills, "status": g.status} for g in db.query(CareerGoal).filter_by(student_id=student.id).all()]


def _skill_gap_payload(goal: CareerGoal, goals: list[CareerGoal], claims: list[tuple[StudentSkill, Skill]], db: Session) -> dict:
    comparison = compare_skills([skill.name for _, skill in claims], goal.desired_skills or [])
    relevance_counts = {}
    for other_goal in goals:
        for name in other_goal.desired_skills or []:
            key = normalize_skill(name)
            relevance_counts[key] = relevance_counts.get(key, 0) + 1
    evidence_ids = {skill_id for (skill_id,) in db.query(Evidence.skill_id).filter(
        Evidence.student_id == goal.student_id, Evidence.skill_id.isnot(None),
        Evidence.evidence_type.in_(["DOCUMENT_BACKED", "ASSESSMENT_BACKED", "PROJECT_BACKED"]),
        Evidence.verification_status != "REJECTED").all()}
    gaps = [{"skill": name, "priority": "HIGH" if relevance_counts.get(normalize_skill(name), 0) > 1 else "NORMAL",
             "active_goal_relevance_count": relevance_counts.get(normalize_skill(name), 0)}
            for name in comparison["missing_skills"]]
    gaps.sort(key=lambda row: (-row["active_goal_relevance_count"], (goal.desired_skills or []).index(row["skill"])))
    evidence_to_strengthen = []
    claims_by_name = {normalize_skill(skill.name): claim for claim, skill in claims}
    for match in comparison["matches"]:
        claim = claims_by_name.get(normalize_skill(match["student_skill"]))
        if claim and claim.skill_id not in evidence_ids:
            evidence_to_strengthen.append({"required_skill": match["required_skill"], "profile_skill": match["student_skill"]})
    return {"goal_id": goal.id, "target_role": goal.target_role,
            "exact_skills": [item["required_skill"] for item in comparison["exact_matches"]],
            "transferable_skills": comparison["related_matches"], "missing_skills": gaps,
            "evidence_to_strengthen": evidence_to_strengthen, "method": comparison["method"],
            "priority_basis": "Frequency across this student's active career goals; this is not labor-market demand."}


@router.get("/career/skill-gaps")
def career_skill_gaps(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goals = db.query(CareerGoal).filter(CareerGoal.student_id == student.id, CareerGoal.status == "ACTIVE").all()
    claims = (db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id)
              .filter(StudentSkill.student_id == student.id).all())
    return [_skill_gap_payload(goal, goals, claims, db) for goal in goals]


@router.get("/career/goals/{goal_id}/skill-gaps")
def career_goal_skill_gaps(goal_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goals = db.query(CareerGoal).filter(CareerGoal.student_id == student.id, CareerGoal.status == "ACTIVE").all()
    goal = next((item for item in goals if item.id == goal_id), None)
    if not goal:
        raise HTTPException(404, "Career goal not found")
    claims = (db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id)
              .filter(StudentSkill.student_id == student.id).all())
    return _skill_gap_payload(goal, goals, claims, db)


@router.post("/career/goals/{goal_id}/guidance")
def career_guidance(goal_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goal = db.query(CareerGoal).filter_by(id=goal_id, student_id=student.id).first()
    if not goal: raise HTTPException(404, "Career goal not found")
    skills = [row[0] for row in db.query(Skill.name).join(StudentSkill, Skill.id == StudentSkill.skill_id)
              .filter(StudentSkill.student_id == student.id).all()]
    desired = goal.desired_skills or []
    missing = [name for name in desired if name.casefold() not in {s.casefold() for s in skills}]
    context = f"Target role: {goal.target_role}\nDesired skills: {desired}\nStudent's listed skills (not necessarily verified): {skills}\nIdentified gaps: {missing}"
    answer = _ai_text(student.user_id, "Provide personalized career guidance, explain the skill gaps, and suggest practical projects and learning activities.", context)
    if answer:
        return {"goal_id": goal.id, "guidance": answer, "provider": "gemini", "notice": "AI-generated suggestions; skill claims are not verified."}
    return {"goal_id": goal.id, "guidance": f"For {goal.target_role}, build evidence for: {', '.join(missing) if missing else 'review current role requirements'}. Use a small project and a documented learning activity for each gap.", "provider": "deterministic_baseline", "notice": "Gemini is not enabled; this is a rule-based suggestion."}


@router.post("/career/roadmap/{roadmap_id}/guidance")
def roadmap_guidance(roadmap_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    roadmap = (db.query(Roadmap).join(CareerGoal).filter(Roadmap.id == roadmap_id,
                CareerGoal.student_id == student.id).first())
    if not roadmap: raise HTTPException(404, "Roadmap not found")
    goal = db.get(CareerGoal, roadmap.goal_id)
    tasks = db.query(RoadmapTask).filter_by(roadmap_id=roadmap.id).order_by(RoadmapTask.order_index).all()
    task_data = [{"title": task.title, "skill": task.skill_name, "status": task.status} for task in tasks]
    context = f"Target role: {goal.target_role}\nExisting roadmap tasks: {task_data}"
    answer = _ai_text(student.user_id, "Explain and improve the learner's existing roadmap with practical sequencing and evidence-producing activities. Do not replace its tasks or invent credentials.", context)
    return {"roadmap_id": roadmap.id, "guidance": answer or "Complete the existing tasks in order, and save a small project or work sample as evidence for each skill.", "provider": "gemini" if answer else "deterministic_baseline", "notice": "AI guidance does not change roadmap tasks."}


@router.post("/students/me/skills/guidance")
def skill_profile_guidance(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    claims = db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id).filter(StudentSkill.student_id == student.id).all()
    rows = []
    for claim, skill in claims:
        evidence_count = db.query(Evidence).filter(Evidence.student_id == student.id, Evidence.skill_id == skill.id,
                             Evidence.verification_status != "REJECTED").count()
        rows.append({"skill": skill.name, "classification": claim.evidence_classification,
                     "verification_status": claim.verification_status, "evidence_records": evidence_count})
    context = f"Skill claims and evidence status: {rows}"
    answer = _ai_text(student.user_id, "Summarize the skill profile, explain which claims have evidence versus self-declaration, and suggest ways to demonstrate skills without claiming verification.", context)
    fallback = (f"Your profile lists {len(rows)} skills. " + ("Add project, assessment, or document evidence and submit it for review." if rows else "Add skills you can currently demonstrate, then attach relevant evidence."))
    return {"summary": answer or fallback, "provider": "gemini" if answer else "deterministic_baseline",
            "notice": "AI suggestions never verify skills; evidence review and consent remain unchanged."}


@router.post("/career/roadmap/generate", status_code=201)
def make_roadmap(goal_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goal = db.query(CareerGoal).filter_by(id=goal_id, student_id=student.id).first()
    if not goal: raise HTTPException(404, "Career goal not found")
    roadmap = generate_roadmap(db, goal, student); db.commit()
    return {"id": roadmap.id, "goal_id": goal.id, "generation_source": roadmap.generation_source,
            "tasks": [{"id": t.id, "title": t.title, "skill_name": t.skill_name, "status": t.status} for t in db.query(RoadmapTask).filter_by(roadmap_id=roadmap.id).order_by(RoadmapTask.order_index).all()]}


@router.get("/career/roadmap")
def get_roadmap(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    goals = db.query(CareerGoal).filter_by(student_id=student.id).all()
    result = []
    for goal in goals:
        for roadmap in db.query(Roadmap).filter_by(goal_id=goal.id).all():
            tasks = db.query(RoadmapTask).filter_by(roadmap_id=roadmap.id).order_by(RoadmapTask.order_index).all()
            result.append({"id": roadmap.id, "goal_id": goal.id, "target_role": goal.target_role, "tasks": [{"id": t.id, "title": t.title, "skill_name": t.skill_name, "status": t.status} for t in tasks]})
    return result


@router.put("/career/roadmap/tasks/{task_id}")
def update_task(task_id: str, data: TaskUpdate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    task = (db.query(RoadmapTask).join(Roadmap).join(CareerGoal).filter(RoadmapTask.id == task_id, CareerGoal.student_id == student.id).first())
    if not task: raise HTTPException(404, "Roadmap task not found")
    task.status = data.status; db.commit(); return {"id": task.id, "status": task.status}


@router.get("/internships", description="Historical dataset rows are explicitly flagged; response remains a JSON array with pagination metadata in headers.")
def internships(q: str | None = None, work_type: str | None = None, location: str | None = None,
                skills: list[str] | None = Query(default=None, description="Repeat the parameter to require multiple skills"),
                experience_level: str | None = None, limit: int = Query(default=50, ge=1, le=100),
                offset: int = Query(default=0, ge=0), response: Response = None, db: Session = Depends(get_db)):
    query = db.query(Internship).filter(Internship.is_active.is_(True))
    if q and q.strip():
        query = query.filter(Internship.title.ilike(f"%{_literal_contains(q.strip())}%", escape="\\"))
    if location and location.strip():
        query = query.filter(Internship.location.ilike(f"%{_literal_contains(location.strip())}%", escape="\\"))
    if work_type:
        value = work_type.strip().upper().replace("-", "_").replace(" ", "_")
        aliases = {"FULLTIME": "FULL_TIME", "PARTTIME": "PART_TIME"}
        value = aliases.get(value, value)
        if value not in {"INTERNSHIP", "FULL_TIME", "PART_TIME", "CONTRACT", "OTHER"}:
            raise HTTPException(422, "work_type must be INTERNSHIP, FULL_TIME, PART_TIME, CONTRACT, or OTHER")
        query = query.filter(Internship.opportunity_type == value)
    if experience_level:
        value = experience_level.strip().upper().replace("-", "_").replace(" ", "_")
        aliases = {"ENTRY": "ENTRY_LEVEL", "MID_SENIOR": "MID_SENIOR_LEVEL"}
        value = aliases.get(value, value)
        if value not in {"ENTRY_LEVEL", "MID_SENIOR_LEVEL", "ASSOCIATE", "DIRECTOR", "EXECUTIVE", "INTERNSHIP", "OTHER"}:
            raise HTTPException(422, "Unsupported experience_level filter")
        query = query.filter(Internship.experience_level == value)
    for requested_skill in dict.fromkeys(x.strip().casefold() for x in (skills or []) if x.strip()):
        has_skill = select(InternshipSkill.id).join(Skill, Skill.id == InternshipSkill.skill_id).where(
            InternshipSkill.internship_id == Internship.id, func.lower(Skill.name) == requested_skill).exists()
        query = query.filter(has_skill)
    total = query.count()
    rows = (query.order_by(Internship.is_demo.desc(), Internship.listed_at.desc().nulls_last(), Internship.id)
            .offset(offset).limit(limit).all())
    if response is not None:
        response.headers["X-Total-Count"] = str(total)
        response.headers["X-Limit"] = str(limit)
        response.headers["X-Offset"] = str(offset)
        response.headers["X-Has-More"] = str(offset + len(rows) < total).lower()
    return [{"id": i.id, "title": i.title, "organization": i.organization, "location": i.location, "duration_weeks": i.duration_weeks,
             "required_skills": i.required_skills, "is_demo": i.is_demo, "opportunity_type": i.opportunity_type,
             "work_type": i.opportunity_type, "experience_level": i.experience_level, "is_historical": i.is_historical,
             "source_dataset": i.source_dataset, "source_job_id": i.source_job_id, "application_url": i.application_url,
             "industry_names": i.industry_names or [], "listed_at": i.listed_at,
             "salary_min": i.salary_min, "salary_median": i.salary_median, "salary_max": i.salary_max,
             "salary_currency": i.salary_currency, "salary_pay_period": i.salary_pay_period} for i in rows]


@router.get("/internships/{internship_id}")
def internship(internship_id: str, db: Session = Depends(get_db)):
    i = db.get(Internship, internship_id)
    if not i or not i.is_active: raise HTTPException(404, "Internship not found")
    return {"id": i.id, "title": i.title, "organization": i.organization, "description": i.description, "location": i.location,
            "duration_weeks": i.duration_weeks, "eligible_branches": i.eligible_branches, "min_academic_year": i.min_academic_year,
            "min_cgpa": i.min_cgpa, "required_skills": i.required_skills, "is_demo": i.is_demo,
            "opportunity_type": i.opportunity_type, "work_type": i.opportunity_type,
            "experience_level": i.experience_level, "is_historical": i.is_historical,
            "source_dataset": i.source_dataset, "source_job_id": i.source_job_id,
            "source_company_id": i.source_company_id, "company_url": i.company_url,
            "company_description": i.company_description, "company_industries": i.company_industries or [],
            "company_specialities": i.company_specialities or [], "company_employee_count": i.company_employee_count,
            "company_follower_count": i.company_follower_count, "industry_names": i.industry_names or [],
            "benefits": i.benefits or [], "application_url": i.application_url, "job_posting_url": i.job_posting_url,
            "salary_min": i.salary_min, "salary_median": i.salary_median, "salary_max": i.salary_max,
            "salary_normalized_annual": i.salary_normalized_annual, "salary_currency": i.salary_currency,
            "salary_pay_period": i.salary_pay_period, "salary_compensation_type": i.salary_compensation_type,
            "listed_at": i.listed_at, "original_listed_at": i.original_listed_at,
            "expires_at": i.expires_at, "closed_at": i.closed_at}


@router.post("/matching/analyze/{internship_id}")
def matching(internship_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    job = db.get(Internship, internship_id)
    if not job or not job.is_active: raise HTTPException(404, "Internship not found")
    result = analyze_match(db, student, job)
    saved = MatchResult(student_id=student.id, internship_id=job.id,
                        match_percentage=result["match_percentage"], eligibility_status=result["eligibility_status"],
                        matching_skills=result["matching_skills"], missing_skills=result["missing_skills"],
                        evidence_supported_skills=result["evidence_supported_skills"],
                        unverified_skills=result["unverified_skills"], explanation=result["explanation"],
                        recommended_actions=result["recommended_actions"])
    db.add(saved); db.commit()
    return {"id": saved.id, "internship_id": job.id, **result}


@router.post("/matching/results/{result_id}/explain")
def explain_match(result_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    result = db.query(MatchResult).filter_by(id=result_id, student_id=student.id).first()
    if not result: raise HTTPException(404, "Match result not found")
    job = db.get(Internship, result.internship_id)
    if not job: raise HTTPException(404, "Internship not found")
    context = (f"Opportunity: {job.title}; organization: {job.organization}; historical: {job.is_historical}.\n"
               f"Existing deterministic result: score={result.match_percentage}%, eligibility={result.eligibility_status}, "
               f"matched={result.matching_skills}, missing={result.missing_skills}, explanation={result.explanation}, "
               f"actions={result.recommended_actions}. Required skills={job.required_skills or []}. "
               "The score and eligibility are authoritative and must not be recalculated or changed.")
    answer = _ai_text(student.user_id, "Explain the supplied internship match result, describe missing skills and eligibility requirements, and recommend preparation steps. Do not imply that a historical posting is open.", context)
    return {"match_result_id": result.id, "guidance": answer or result.explanation + " Preparation: " + "; ".join(result.recommended_actions),
            "provider": "gemini" if answer else "deterministic_baseline",
            "match_percentage": result.match_percentage, "eligibility_status": result.eligibility_status,
            "notice": "The displayed score and eligibility are deterministic system results; guidance does not alter them."}


@router.get("/matching/results")
def match_history(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    rows = db.query(MatchResult).filter_by(student_id=student.id).order_by(MatchResult.created_at.desc()).all()
    return [{"id": r.id, "internship_id": r.internship_id, "match_percentage": r.match_percentage, "eligibility_status": r.eligibility_status,
             "matching_skills": r.matching_skills, "missing_skills": r.missing_skills, "evidence_supported_skills": r.evidence_supported_skills,
             "unverified_skills": r.unverified_skills, "explanation": r.explanation, "recommended_actions": r.recommended_actions} for r in rows]


@router.post("/teams", status_code=201)
def create_team(data: TeamCreate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    team = Team(owner_student_id=student.id, name=data.name, project_description=data.project_description, required_skills=data.required_skills)
    db.add(team); db.flush(); db.add(TeamMember(team_id=team.id, student_id=student.id, role="OWNER")); db.commit()
    return {"id": team.id, "name": team.name, "required_skills": team.required_skills}


@router.get("/teams")
def list_my_teams(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    """List teams the authenticated student belongs to without exposing member PII."""
    rows = (db.query(Team, TeamMember.role).join(TeamMember, TeamMember.team_id == Team.id)
            .filter(TeamMember.student_id == student.id).order_by(Team.created_at.desc()).all())
    return [{"id": team.id, "name": team.name, "project_description": team.project_description,
             "required_skills": team.required_skills or [], "role": role}
            for team, role in rows]


@router.post("/teams/{team_id}/members", status_code=201)
def add_member(team_id: str, data: TeamMemberCreate, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    team = db.query(Team).filter_by(id=team_id, owner_student_id=student.id).first()
    if not team: raise HTTPException(404, "Team not found")
    if not db.get(StudentProfile, data.student_id): raise HTTPException(404, "Student profile not found")
    if db.query(TeamMember).filter_by(team_id=team.id, student_id=data.student_id).first():
        raise HTTPException(409, "Student is already a team member")
    invitation = TeamInvitation(team_id=team.id, invitee_student_id=data.student_id,
                                invited_by_student_id=student.id, role=data.role, status="PENDING")
    db.add(invitation)
    try: db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "A pending invitation already exists") from exc
    return {"id": invitation.id, "team_id": team_id, "student_id": invitation.invitee_student_id,
            "role": invitation.role, "status": invitation.status}


@router.get("/teams/invitations")
def team_invitations(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    rows = (db.query(TeamInvitation, Team).join(Team, Team.id == TeamInvitation.team_id)
            .filter(TeamInvitation.invitee_student_id == student.id, TeamInvitation.status == "PENDING")
            .order_by(TeamInvitation.created_at.desc()).all())
    return [{"id": invitation.id, "team_id": team.id, "team_name": team.name,
             "role": invitation.role, "status": invitation.status, "created_at": invitation.created_at}
            for invitation, team in rows]


@router.post("/teams/invitations/{invitation_id}/accept", status_code=201)
def accept_team_invitation(invitation_id: str, student: StudentProfile = Depends(current_student),
                           db: Session = Depends(get_db)):
    invitation = db.query(TeamInvitation).filter_by(id=invitation_id, invitee_student_id=student.id,
                                                    status="PENDING").first()
    if not invitation:
        raise HTTPException(404, "Invitation not found")
    if db.query(TeamMember).filter_by(team_id=invitation.team_id, student_id=student.id).first():
        raise HTTPException(409, "Student is already a team member")
    member = TeamMember(team_id=invitation.team_id, student_id=student.id, role=invitation.role)
    invitation.status = "ACCEPTED"
    db.add(member)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Invitation has already been accepted") from exc
    return {"id": member.id, "team_id": member.team_id, "student_id": member.student_id,
            "role": member.role, "invitation_id": invitation.id, "status": invitation.status}


@router.get("/teams/recommendations")
def team_recommendations(team_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    team = db.query(Team).filter_by(id=team_id, owner_student_id=student.id).first()
    if not team: raise HTTPException(404, "Team not found")
    members = {m.student_id for m in db.query(TeamMember).filter_by(team_id=team.id).all()}
    covered = set()
    if members:
        covered.update(normalize_skill(row[0]) for row in db.query(Skill.name).join(StudentSkill, Skill.id == StudentSkill.skill_id)
                       .filter(StudentSkill.student_id.in_(members)).all())
    uncovered_requirements = [req for req in team.required_skills if normalize_skill(req) not in covered]
    if not uncovered_requirements:
        return []
    candidates_query = db.query(StudentProfile).filter(StudentProfile.id != student.id,
                                                        StudentProfile.is_discoverable.is_(True))
    if members:
        candidates_query = candidates_query.filter(~StudentProfile.id.in_(members))
    suggestions = []
    owner_interests = [str(value).strip() for value in (student.interests or []) if str(value).strip()]
    last_id = ""
    while True:
        candidates = candidates_query.filter(StudentProfile.id > last_id).order_by(StudentProfile.id).limit(100).all()
        if not candidates:
            break
        last_id = candidates[-1].id
        candidate_ids = [candidate.id for candidate in candidates]
        candidate_skills: dict[str, list[str]] = {candidate_id: [] for candidate_id in candidate_ids}
        for candidate_id, name in (db.query(StudentSkill.student_id, Skill.name)
                                   .join(Skill, StudentSkill.skill_id == Skill.id)
                                   .filter(StudentSkill.student_id.in_(candidate_ids)).all()):
            candidate_skills[candidate_id].append(name)
        for candidate in candidates:
            comparison = compare_skills(candidate_skills[candidate.id], uncovered_requirements)
            if not comparison["matches"]:
                continue
            candidate_interests = [str(value).strip() for value in (candidate.interests or []) if str(value).strip()]
            shared_interests = max((cosine_similarity(a, b) for a in candidate_interests for b in owner_interests), default=0.0)
            project_interest = max((cosine_similarity(value, team.project_description) for value in candidate_interests), default=0.0)
            interest_score = max(shared_interests, project_interest)
            compatibility = round(100 * (0.85 * comparison["coverage"] + 0.15 * interest_score))
            semantic = comparison["related_matches"]
            reason = (f"Listed skills cover {len(comparison['matches'])} of {len(uncovered_requirements)} uncovered requirements"
                      f" ({len(comparison['exact_matches'])} exact, {len(semantic)} related). "
                      f"Interest alignment: {round(interest_score * 100)}%." if candidate_interests or owner_interests
                      else f"Listed skills cover {len(comparison['matches'])} of {len(uncovered_requirements)} uncovered requirements.")
            suggestions.append({"student_id": candidate.id,
                                "complementary_skills": list(dict.fromkeys(item["student_skill"] for item in comparison["matches"])),
                                "covered_requirements": list(dict.fromkeys(item["required_skill"] for item in comparison["matches"])),
                                "related_matches": semantic, "compatibility_score": compatibility,
                                "score_breakdown": {"skill_complement": round(comparison["coverage"] * 100, 2),
                                                    "interest_alignment": round(interest_score * 100, 2)},
                                "explanation": reason + " Recommendations only include students who opted in to discovery; listed skills are not independently verified."})
    suggestions.sort(key=lambda item: (-item["compatibility_score"], item["student_id"]))
    return suggestions


@router.post("/teams/{team_id}/recommendations/{candidate_id}/explain")
def explain_team_recommendation(team_id: str, candidate_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    team = db.query(Team).filter_by(id=team_id, owner_student_id=student.id).first()
    if not team: raise HTTPException(404, "Team not found")
    candidate = db.get(StudentProfile, candidate_id)
    if not candidate or candidate.id == student.id or not candidate.is_discoverable:
        raise HTTPException(404, "Recommendation not found")
    members = {m.student_id for m in db.query(TeamMember).filter_by(team_id=team.id).all()}
    if candidate_id in members: raise HTTPException(404, "Recommendation not found")
    candidate_skills = [row[0] for row in db.query(Skill.name).join(StudentSkill, Skill.id == StudentSkill.skill_id)
                        .filter(StudentSkill.student_id == candidate.id).all()]
    team_skills = set()
    for member_id in members:
        team_skills.update(normalize_skill(row[0]) for row in db.query(Skill.name).join(StudentSkill, Skill.id == StudentSkill.skill_id)
                           .filter(StudentSkill.student_id == member_id).all())
    uncovered = [name for name in (team.required_skills or []) if normalize_skill(name) not in team_skills]
    comparison = compare_skills(candidate_skills, uncovered)
    if not comparison["matches"]: raise HTTPException(404, "Recommendation not found")
    complement = list(dict.fromkeys(item["student_skill"] for item in comparison["matches"]))
    context = f"Project: {team.project_description}\nTeam required skills not currently represented: {uncovered}\nOpted-in candidate complementary skills: {complement}"
    answer = _ai_text(student.user_id, "Explain the existing compatibility recommendation and suggest a suitable project role based only on the supplied complementary skills. Do not infer personal traits or reveal identity.", context)
    return {"candidate_id": candidate.id, "guidance": answer or "The candidate's listed skills cover: " + ", ".join(complement) + ". A suitable role would use those skills on the project deliverables.",
            "provider": "gemini" if answer else "deterministic_baseline",
            "notice": "Recommendation contains no email or profile contact details; TeamSync discoverability remains opt-in."}


@router.post("/documents/upload", status_code=201)
async def upload_document(file: UploadFile = File(...), student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    content = await file.read(settings.max_upload_bytes + 1)
    extension = validate_upload(content, file.content_type, file.filename)
    if file.content_type not in {"application/pdf", "text/plain"}:
        raise HTTPException(415, "Academic documents must be PDF or plain text")
    name = display_filename(file.filename)
    path = student_storage_path(student.id, extension)
    path.write_bytes(content)
    extracted = extract_document_text(content, extension)
    doc = LearningDocument(student_id=student.id, file_name=name, stored_path=str(path), mime_type=file.content_type, byte_size=len(content), extracted_text=extracted)
    db.add(doc)
    try:
        db.commit()
    except Exception:
        db.rollback()
        path.unlink(missing_ok=True)
        raise
    return {"id": doc.id, "file_name": name, "text_extracted": extracted is not None,
            "skill_suggestions": extract_skills(extracted),
            "skill_text_extracted": extracted is not None,
            "skill_extraction_method": "dictionary_pattern_matching"}


@router.get("/documents")
def documents(student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    return [{"id": d.id, "file_name": d.file_name, "mime_type": d.mime_type, "byte_size": d.byte_size, "created_at": d.created_at}
            for d in db.query(LearningDocument).filter_by(student_id=student.id).all()]


def owned_document(document_id: str, student: StudentProfile, db: Session):
    doc = db.query(LearningDocument).filter_by(id=document_id, student_id=student.id).first()
    if not doc: raise HTTPException(404, "Document not found")
    return doc


@router.post("/documents/{document_id}/summarize")
def summarize(document_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    doc = owned_document(document_id, student, db)
    if not doc.extracted_text: raise HTTPException(422, "No extractable text is available for this document")
    answer = _ai_text(student.user_id, "Summarize the supplied document accurately and identify key concepts and study recommendations. If evidence is insufficient, state that.", doc.extracted_text)
    if answer:
        return {"document_id": doc.id, "summary": answer, "provider": "gemini", "notice": "AI-generated from your extracted document text, which is sent to Google Gemini for this response."}
    # Baseline excerpt is explicit and does not claim to be an AI-generated summary.
    excerpt = " ".join(doc.extracted_text.split())[:800]
    return {"document_id": doc.id, "summary": excerpt, "provider": "deterministic_excerpt", "notice": "Gemini is not enabled; this is a deterministic text excerpt, not an AI-generated summary."}


@router.post("/documents/{document_id}/ask")
def ask(document_id: str, data: AskRequest, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    doc = owned_document(document_id, student, db)
    if not doc.extracted_text: raise HTTPException(422, "No extractable text is available for this document")
    if not is_gemini_available():
        return {"document_id": doc.id, "question": data.question, "answer": "Document Q&A is unavailable because Gemini is not enabled on this backend.",
                "provider": "unconfigured", "supported": False}
    answer = _ai_text(student.user_id, "Answer the student's question using only the supplied document text. Cite a short relevant phrase or section when possible; if the text does not contain enough information, explicitly say so.",
                      f"Question: {data.question}\nDocument text:\n{doc.extracted_text}")
    return {"document_id": doc.id, "question": data.question, "answer": answer or "Document Q&A is not configured.",
            "provider": "gemini" if answer else "unconfigured", "supported": bool(answer),
            "notice": "Document text is sent to Google Gemini for this response; do not upload sensitive information."}


@router.post("/documents/{document_id}/skills/explain")
def explain_document_skills(document_id: str, student: StudentProfile = Depends(current_student), db: Session = Depends(get_db)):
    doc = owned_document(document_id, student, db)
    if not doc.extracted_text: raise HTTPException(422, "No extractable text is available for this document")
    suggestions = extract_skills(doc.extracted_text)
    context = f"Dictionary-based skill suggestions: {suggestions}\nExtracted document text:\n{doc.extracted_text}"
    answer = _ai_text(student.user_id, "Explain why each listed skill was suggested based on the text. Identify uncertainty and advise the student to review before adding. Never mark a skill verified.", context)
    return {"document_id": doc.id, "skill_suggestions": suggestions,
            "guidance": answer or ("Possible skill terms found: " + (", ".join(suggestions) if suggestions else "none") + ". These are dictionary matches and require your review; they do not verify proficiency."),
            "provider": "gemini" if answer else "deterministic_baseline",
            "notice": "AI explanations never verify skills; adding one records it as self-declared. When Gemini is enabled, the extracted document text is sent to Google."}
