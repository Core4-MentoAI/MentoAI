"""Idempotent demo seed data. Every opportunity is clearly labelled as a sample."""
import os
from app.database.session import SessionLocal
from app.database.init_db import init_db
from app.core.security import hash_password
from app.models.entities import (CareerGoal, Evidence, Internship, InternshipSkill, Project, Roadmap, RoadmapTask,
                                 Skill, StudentProfile, StudentSkill, User)


def seed() -> None:
    init_db()
    with SessionLocal() as db:
        demo_user = db.query(User).filter_by(email="demo.student@careerbridge.local").first()
        demo_password = os.getenv("CAREERBRIDGE_DEMO_USER_PASSWORD")
        if not demo_user and demo_password:
            if len(demo_password.encode("utf-8")) < 16:
                raise ValueError("CAREERBRIDGE_DEMO_USER_PASSWORD must contain at least 16 UTF-8 bytes")
            demo_user = User(email="demo.student@careerbridge.local", full_name="Sample Demo Student",
                             password_hash=hash_password(demo_password))
            db.add(demo_user); db.flush()
            profile = StudentProfile(user_id=demo_user.id, institution="Sample University", branch="Computer Science",
                                     academic_year=2, cgpa=8.2, bio="Sample profile for local demonstrations.", interests=["Data Science"])
            db.add(profile); db.flush()
        else:
            profile = db.query(StudentProfile).filter_by(user_id=demo_user.id).first() if demo_user else None
        for name, category in [("Python", "Programming"), ("SQL", "Data"), ("Pandas", "Data"),
                               ("Scikit-learn", "Machine Learning"), ("React", "Frontend"), ("UI/UX", "Design")]:
            if not db.query(Skill).filter(Skill.name.ilike(name)).first(): db.add(Skill(name=name, category=category))
        if not db.query(Internship).filter_by(title="Sample Data Science Internship").first():
            db.add(Internship(title="Sample Data Science Internship", organization="CareerBridge Demo Organization",
                              description="Sample listing for local development. This is not a real internship.",
                              location="Remote (demo)", duration_weeks=8, eligible_branches=["Computer Science", "Data Science"],
                              min_academic_year=2, min_cgpa=7.0, required_skills=["Python", "Pandas", "SQL"], is_demo=True))
        for opportunity in db.query(Internship).filter(Internship.source_job_id.is_(None)).all():
            for required_name in opportunity.required_skills or []:
                skill = db.query(Skill).filter(Skill.name.ilike(required_name)).first()
                if skill and not db.query(InternshipSkill).filter_by(internship_id=opportunity.id, skill_id=skill.id).first():
                    db.add(InternshipSkill(internship_id=opportunity.id, skill_id=skill.id))
        for name, proficiency in [("Python", 3), ("Pandas", 2)]:
            skill = db.query(Skill).filter(Skill.name.ilike(name)).first()
            if skill and profile and not db.query(StudentSkill).filter_by(student_id=profile.id, skill_id=skill.id).first():
                db.add(StudentSkill(student_id=profile.id, skill_id=skill.id, proficiency=proficiency,
                                    evidence_classification="SELF_DECLARED", verification_status="UNVERIFIED"))
        if profile and not db.query(Project).filter_by(student_id=profile.id, title="Sample Student Data Project").first():
            project = Project(student_id=profile.id, title="Sample Student Data Project",
                              description="Demonstration project using Python and Pandas.", is_demo=True)
            db.add(project); db.flush()
            python_skill = db.query(Skill).filter(Skill.name.ilike("Python")).first()
            db.add(Evidence(student_id=profile.id, skill_id=python_skill.id if python_skill else None,
                            project_id=project.id, evidence_type="PROJECT_BACKED", verification_status="PENDING",
                            provenance="sample_seed", notes="Demo evidence; not independently verified."))
        if profile and not db.query(CareerGoal).filter_by(student_id=profile.id, target_role="Data Analyst").first():
            goal = CareerGoal(student_id=profile.id, target_role="Data Analyst", desired_skills=["SQL", "Pandas", "Data Visualization"])
            db.add(goal); db.flush()
            roadmap = Roadmap(goal_id=goal.id, generation_source="DETERMINISTIC_BASELINE"); db.add(roadmap); db.flush()
            for idx, skill_name in enumerate(goal.desired_skills):
                db.add(RoadmapTask(roadmap_id=roadmap.id, title=f"Develop {skill_name}", skill_name=skill_name,
                                   description=f"Sample roadmap action: practice {skill_name} and add evidence.", order_index=idx))
        db.commit()


if __name__ == "__main__":
    seed()
