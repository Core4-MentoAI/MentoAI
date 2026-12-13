import os
from fastapi.testclient import TestClient
import fitz
from pathlib import Path
from jose import jwt
from datetime import datetime, timedelta, timezone
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.main import app
from app.database.dependencies import get_db
from app.database.session import Base
from app.models.entities import Internship, TeamMember
from app.core.config import settings
from app.models.entities import Evidence, Skill, StudentSkill


_test_database_url = os.getenv("CAREERBRIDGE_TEST_DATABASE_URL")
if _test_database_url:
    engine = create_engine(_test_database_url, pool_pre_ping=True)
else:
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
if engine.dialect.name == "sqlite":
    @event.listens_for(engine, "connect")
    def _sqlite_foreign_keys(connection, _record):
        connection.execute("PRAGMA foreign_keys=ON")
TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def override_db():
    with TestingSession() as db:
        yield db


def setup_client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    app.dependency_overrides[get_db] = override_db
    return TestClient(app)


def test_health():
    with setup_client() as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"
    app.dependency_overrides.clear()


def test_team_list_contains_only_teams_the_authenticated_student_belongs_to():
    with setup_client() as client:
        owner = client.post("/api/v1/auth/register", json={
            "email": "team-owner@example.edu", "password": "safe-password-123", "full_name": "Team Owner"
        })
        outsider = client.post("/api/v1/auth/register", json={
            "email": "team-outsider@example.edu", "password": "safe-password-123", "full_name": "Outsider"
        })
        owner_headers = {"Authorization": f"Bearer {owner.json()['access_token']}"}
        outsider_headers = {"Authorization": f"Bearer {outsider.json()['access_token']}"}
        created = client.post("/api/v1/teams", headers=owner_headers, json={
            "name": "Demo team", "project_description": "Build a demo", "required_skills": ["Python"]
        })
        assert created.status_code == 201
        owner_teams = client.get("/api/v1/teams", headers=owner_headers)
        outsider_teams = client.get("/api/v1/teams", headers=outsider_headers)
        assert owner_teams.status_code == 200
        assert [team["id"] for team in owner_teams.json()] == [created.json()["id"]]
        assert owner_teams.json()[0]["role"] == "OWNER"
        assert "email" not in owner_teams.json()[0]
        assert outsider_teams.status_code == 200
        assert outsider_teams.json() == []
    app.dependency_overrides.clear()


def test_registration_profile_and_self_declared_skill():
    with setup_client() as client:
        created = client.post("/api/v1/auth/register", json={
            "email": "student@example.edu", "password": "safe-password-123", "full_name": "Demo Student"
        })
        assert created.status_code == 201
        headers = {"Authorization": f"Bearer {created.json()['access_token']}"}
        profile = client.get("/api/v1/students/me", headers=headers)
        assert profile.status_code == 200
        assert profile.json()["full_name"] == "Demo Student"
        login = client.post("/api/v1/auth/login", json={"email": "student@example.edu", "password": "safe-password-123"})
        assert login.status_code == 200
        assert client.post("/api/v1/auth/login", json={"email": "student@example.edu", "password": "bad-password"}).status_code == 401
        skill = client.post("/api/v1/students/me/skills", headers=headers, json={"name": "Python", "proficiency": 2})
        assert skill.status_code == 201
        assert skill.json()["evidence_classification"] == "SELF_DECLARED"
        assert skill.json()["verification_status"] == "UNVERIFIED"
        skills = client.get("/api/v1/students/me/skills", headers=headers).json()
        assert skills[0]["id"] == skill.json()["id"]
        assert skills[0]["skill_id"]
        assert client.get("/api/v1/students/me").status_code == 401
        assert client.get("/api/v1/students/me", headers={"Authorization": "Bearer invalid-token"}).status_code == 401
        expired = jwt.encode({"sub": "not-a-user", "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
                             settings.jwt_secret_key, algorithm=settings.jwt_algorithm)
        assert client.get("/api/v1/students/me", headers={"Authorization": f"Bearer {expired}"}).status_code == 401
    app.dependency_overrides.clear()


def test_dashboard_counts_follow_saved_student_activity_without_seed_data():
    with setup_client() as client:
        registration = client.post("/api/v1/auth/register", json={
            "email": "dashboard-counts@example.edu", "password": "safe-password-123", "full_name": "New Student"
        })
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        assert client.get("/api/v1/students/me/dashboard", headers=headers).json() == {
            "skills_count": 0, "evidence_count": 0, "active_goals": 0, "recent_matches": 0,
        }
        assert client.post("/api/v1/students/me/skills", headers=headers,
                           json={"name": "Python"}).status_code == 201
        evidence = client.post("/api/v1/evidence/upload", headers=headers,
                               files={"file": ("python-notes.txt", b"Python loops and functions", "text/plain")})
        assert evidence.status_code == 201
        goal = client.post("/api/v1/career/goals", headers=headers,
                           json={"target_role": "Developer", "desired_skills": ["Python"]})
        assert goal.status_code == 201
        assert client.post("/api/v1/career/roadmap/generate", headers=headers,
                           params={"goal_id": goal.json()["id"]}).status_code == 201
        with TestingSession() as db:
            job = Internship(title="Test opportunity", organization="Test", description="Test record",
                             required_skills=["Python"], is_demo=True)
            db.add(job)
            db.commit()
            job_id = job.id
        assert client.post(f"/api/v1/matching/analyze/{job_id}", headers=headers).status_code == 200
        assert client.get("/api/v1/students/me/dashboard", headers=headers).json() == {
            "skills_count": 1, "evidence_count": 1, "active_goals": 1, "recent_matches": 1,
        }
    app.dependency_overrides.clear()


def test_duplicate_registration_and_invalid_login():
    with setup_client() as client:
        payload = {"email": "student@example.edu", "password": "safe-password-123", "full_name": "Demo Student"}
        assert client.post("/api/v1/auth/register", json=payload).status_code == 201
        assert client.post("/api/v1/auth/register", json=payload).status_code == 409
        assert client.post("/api/v1/auth/login", json={"email": payload["email"], "password": "wrong-password"}).status_code == 401
    app.dependency_overrides.clear()


def test_roadmap_and_matching_keep_eligibility_separate():
    with setup_client() as client:
        with TestingSession() as db:
            job = Internship(title="Demo placement", organization="Demo", description="Sample only",
                             eligible_branches=["Computer Science"], min_academic_year=2, min_cgpa=7.0,
                             required_skills=["Python", "SQL"], is_demo=True)
            db.add(job)
            db.commit()
            job_id = job.id
        registration = client.post("/api/v1/auth/register", json={
            "email": "roadmap@example.edu", "password": "safe-password-123", "full_name": "Roadmap Student"
        })
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        goal = client.post("/api/v1/career/goals", headers=headers,
                           json={"target_role": "Data Analyst", "desired_skills": ["SQL", "Python"]})
        assert goal.status_code == 201
        roadmap = client.post("/api/v1/career/roadmap/generate", headers=headers, params={"goal_id": goal.json()["id"]})
        assert roadmap.status_code == 201
        assert len(roadmap.json()["tasks"]) == 2
        result = client.post(f"/api/v1/matching/analyze/{job_id}", headers=headers)
        assert result.status_code == 200
        assert result.json()["match_percentage"] == 0
        assert result.json()["eligibility_status"] == "INSUFFICIENT_INFORMATION"
        assert set(result.json()["missing_skills"]) == {"Python", "SQL"}
        explanation = client.post(f"/api/v1/matching/results/{result.json()['id']}/explain", headers=headers)
        assert explanation.status_code == 200
        assert explanation.json()["match_percentage"] == result.json()["match_percentage"]
        assert explanation.json()["eligibility_status"] == result.json()["eligibility_status"]
        outsider = client.post("/api/v1/auth/register", json={
            "email": "match-explanation-outsider@example.edu", "password": "safe-password-123", "full_name": "Outsider"
        })
        outsider_headers = {"Authorization": f"Bearer {outsider.json()['access_token']}"}
        assert client.post(f"/api/v1/matching/results/{result.json()['id']}/explain", headers=outsider_headers).status_code == 404
    app.dependency_overrides.clear()


def test_upload_rejects_content_type_spoofing():
    with setup_client() as client:
        registration = client.post("/api/v1/auth/register", json={
            "email": "upload@example.edu", "password": "safe-password-123", "full_name": "Upload Student"
        })
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        response = client.post("/api/v1/evidence/upload", headers=headers,
                               files={"file": ("fake.pdf", b"not a pdf", "application/pdf")})
        assert response.status_code == 415
    app.dependency_overrides.clear()


def test_uploads_return_reviewable_skill_suggestions_without_verifying_them(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path))
    with setup_client() as client:
        registration = client.post("/api/v1/auth/register", json={
            "email": "skill-extraction@example.edu", "password": "safe-password-123", "full_name": "Skill Student"
        })
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        document = client.post("/api/v1/documents/upload", headers=headers,
                               files={"file": ("notes.txt", b"I used Python, SQL, and React in class.", "text/plain")})
        assert document.status_code == 201
        assert document.json()["skill_suggestions"] == ["python", "react", "sql"]
        assert document.json()["skill_text_extracted"] is True
        assert document.json()["skill_extraction_method"] == "dictionary_pattern_matching"
        # Extraction suggests; it never silently adds a verified/student skill.
        assert client.get("/api/v1/students/me/skills", headers=headers).json() == []

        evidence = client.post("/api/v1/evidence/upload", headers=headers,
                               files={"file": ("proof.txt", b"Python and SQL evidence text.", "text/plain")})
        assert evidence.status_code == 201
        assert evidence.json()["skill_suggestions"] == ["python", "sql"]
        assert evidence.json()["skill_text_extracted"] is True
    app.dependency_overrides.clear()


def test_upload_validation_filename_size_and_valid_pdf(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path))
    with setup_client() as client:
        registration = client.post("/api/v1/auth/register", json={
            "email": "files@example.edu", "password": "safe-password-123", "full_name": "File Student"
        })
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        assert client.post("/api/v1/evidence/upload", headers=headers,
                           files={"file": ("empty.txt", b"", "text/plain")}).status_code == 422
        assert client.post("/api/v1/evidence/upload", headers=headers,
                           files={"file": ("wrong.pdf", b"hello", "text/plain")}).status_code == 415
        assert client.post("/api/v1/evidence/upload", headers=headers,
                           files={"file": ("bad.pdf", b"%PDF-this is not a valid document", "application/pdf")}).status_code == 415
        monkeypatch.setattr(settings, "max_upload_bytes", 5)
        assert client.post("/api/v1/evidence/upload", headers=headers,
                           files={"file": ("large.txt", b"123456", "text/plain")}).status_code == 413
        monkeypatch.setattr(settings, "max_upload_bytes", 10 * 1024 * 1024)
        client.post("/api/v1/students/me/skills", headers=headers, json={"name": "Research"})
        with TestingSession() as db:
            skill_id = db.query(StudentSkill).first().skill_id
        pdf = fitz.open()
        page = pdf.new_page()
        page.insert_text((72, 72), "Sample evidence")
        content = pdf.tobytes()
        pdf.close()
        response = client.post("/api/v1/evidence/upload", headers=headers,
                               params={"skill_id": skill_id, "evidence_type": "PROJECT_BACKED"},
                               files={"file": ("../../escape.pdf", content, "application/pdf")})
        assert response.status_code == 201
        assert response.json()["evidence_type"] == "DOCUMENT_BACKED"
        with TestingSession() as db:
            stored = db.query(Evidence).filter_by(id=response.json()["id"]).first()
            assert stored.file_name == "escape.pdf"
            assert Path(stored.stored_path).parent == tmp_path / stored.student_id
            assert Path(stored.stored_path).suffix == ".pdf"
            claim = db.query(StudentSkill).filter_by(skill_id=skill_id).first()
            assert claim.evidence_classification == "DOCUMENT_BACKED"
            assert claim.verification_status == "UNVERIFIED"
    app.dependency_overrides.clear()


def test_student_ownership_for_documents_and_evidence(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path))
    with setup_client() as client:
        first = client.post("/api/v1/auth/register", json={"email": "one@example.edu", "password": "safe-password-123", "full_name": "One"})
        second = client.post("/api/v1/auth/register", json={"email": "two@example.edu", "password": "safe-password-123", "full_name": "Two"})
        one = {"Authorization": f"Bearer {first.json()['access_token']}"}
        two = {"Authorization": f"Bearer {second.json()['access_token']}"}
        doc = client.post("/api/v1/documents/upload", headers=one, files={"file": ("notes.txt", b"private course notes", "text/plain")})
        assert doc.status_code == 201
        evidence = client.post("/api/v1/evidence/upload", headers=one,
                               files={"file": ("proof.txt", b"private evidence", "text/plain")})
        assert evidence.status_code == 201
        assert client.get("/api/v1/documents", headers=two).json() == []
        assert client.post(f"/api/v1/documents/{doc.json()['id']}/summarize", headers=two).status_code == 404
        assert client.post(f"/api/v1/documents/{doc.json()['id']}/ask", headers=two, json={"question": "What is this?"}).status_code == 404
        assert client.get(f"/api/v1/evidence/{evidence.json()['id']}", headers=two).status_code == 404
    app.dependency_overrides.clear()


def test_evidence_and_claims_receive_different_match_credit():
    with setup_client() as client:
        job = Internship(title="Evidence placement", organization="Demo", description="Test",
                         required_skills=["Python", "SQL"], is_demo=True)
        with TestingSession() as db:
            db.add(job); db.commit(); job_id = job.id
        reg = client.post("/api/v1/auth/register", json={"email": "match@example.edu", "password": "safe-password-123", "full_name": "Matcher"})
        headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}
        client.post("/api/v1/students/me/skills", headers=headers, json={"name": "Python"})
        client.post("/api/v1/students/me/skills", headers=headers, json={"name": "SQL"})
        with TestingSession() as db:
            py = db.query(Skill).filter_by(name="Python").first()
            python_id = py.id
        project = client.post("/api/v1/students/me/projects", headers=headers,
                              json={"title": "Python analysis", "description": "Evidence project", "skill_ids": [python_id]})
        assert project.status_code == 201
        assert project.json()["evidence_created"] == 1
        skills = {item["name"]: item for item in client.get("/api/v1/students/me/skills", headers=headers).json()}
        assert skills["Python"]["evidence_classification"] == "PROJECT_BACKED"
        assert skills["SQL"]["evidence_classification"] == "SELF_DECLARED"
        result = client.post(f"/api/v1/matching/analyze/{job_id}", headers=headers).json()
        assert result["evidence_supported_skills"] == ["Python"]
        assert result["unverified_skills"] == ["SQL"]
        assert result["match_percentage"] == 75
    app.dependency_overrides.clear()


def test_eligibility_failures_task_updates_and_team_ownership():
    with setup_client() as client:
        job = Internship(title="Eligibility placement", organization="Demo", description="Test",
                         eligible_branches=["Computer Science"], min_academic_year=3, min_cgpa=8.0,
                         required_skills=["Python"], is_demo=True)
        with TestingSession() as db:
            db.add(job); db.commit(); job_id = job.id
        first = client.post("/api/v1/auth/register", json={"email": "owner@example.edu", "password": "safe-password-123", "full_name": "Owner"})
        second = client.post("/api/v1/auth/register", json={"email": "other@example.edu", "password": "safe-password-123", "full_name": "Other"})
        third = client.post("/api/v1/auth/register", json={"email": "stranger@example.edu", "password": "safe-password-123", "full_name": "Stranger"})
        owner = {"Authorization": f"Bearer {first.json()['access_token']}"}
        other = {"Authorization": f"Bearer {second.json()['access_token']}"}
        stranger = {"Authorization": f"Bearer {third.json()['access_token']}"}
        client.put("/api/v1/students/me", headers=owner, json={"branch": "Physics", "academic_year": 1, "cgpa": 5.5})
        client.post("/api/v1/students/me/skills", headers=owner, json={"name": "Python"})
        with TestingSession() as db:
            claim = db.query(StudentSkill).join(Skill).filter(Skill.name == "Python").first()
            db.add(Evidence(student_id=claim.student_id, skill_id=claim.skill_id, evidence_type="PROJECT_BACKED",
                            verification_status="PENDING", provenance="test")); db.commit()
        match = client.post(f"/api/v1/matching/analyze/{job_id}", headers=owner).json()
        assert match["eligibility_status"] == "NOT_ELIGIBLE"
        assert match["match_percentage"] == 100
        goal = client.post("/api/v1/career/goals", headers=owner, json={"target_role": "Researcher", "desired_skills": ["Python"]}).json()
        roadmap = client.post("/api/v1/career/roadmap/generate", headers=owner, params={"goal_id": goal["id"]}).json()
        task_id = roadmap["tasks"][0]["id"]
        assert client.put(f"/api/v1/career/roadmap/tasks/{task_id}", headers=owner, json={"status": "COMPLETED"}).status_code == 200
        assert client.put(f"/api/v1/career/roadmap/tasks/{task_id}", headers=other, json={"status": "TODO"}).status_code == 404
        team = client.post("/api/v1/teams", headers=owner, json={"name": "Study team", "project_description": "Research", "required_skills": []})
        assert team.status_code == 201
        other_profile_id = client.get("/api/v1/students/me", headers=other).json()["id"]
        invitation = client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=owner,
                                 json={"student_id": other_profile_id})
        assert invitation.status_code == 201 and invitation.json()["status"] == "PENDING"
        assert client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=owner,
                           json={"student_id": other_profile_id}).status_code == 409
        assert client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=other,
                           json={"student_id": client.get("/api/v1/students/me", headers=owner).json()["id"]}).status_code == 404
        assert client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=owner,
                           json={"student_id": "missing-student"}).status_code == 404
        assert client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=other,
                           json={"student_id": "missing-student"}).status_code == 404
        received = client.get("/api/v1/teams/invitations", headers=other)
        assert len(received.json()) == 1 and received.json()[0]["id"] == invitation.json()["id"]
        assert not {"email", "full_name", "bio"}.intersection(received.json()[0])
        with TestingSession() as db:
            assert db.query(TeamMember).filter_by(team_id=team.json()["id"], student_id=other_profile_id).count() == 0
        assert client.get("/api/v1/teams/invitations", headers=stranger).json() == []
        assert client.post(f"/api/v1/teams/invitations/{invitation.json()['id']}/accept", headers=stranger).status_code == 404
        assert client.post(f"/api/v1/teams/invitations/{invitation.json()['id']}/accept", headers=owner).status_code == 404
        accepted = client.post(f"/api/v1/teams/invitations/{invitation.json()['id']}/accept", headers=other)
        assert accepted.status_code == 201 and accepted.json()["status"] == "ACCEPTED"
        with TestingSession() as db:
            assert db.query(TeamMember).filter_by(team_id=team.json()["id"], student_id=other_profile_id).count() == 1
        assert client.get("/api/v1/teams/invitations", headers=other).json() == []
        assert client.post(f"/api/v1/teams/invitations/{invitation.json()['id']}/accept", headers=other).status_code == 404
        assert client.post(f"/api/v1/teams/{team.json()['id']}/members", headers=owner,
                           json={"student_id": other_profile_id}).status_code == 409
    app.dependency_overrides.clear()


def test_team_recommendations_require_discoverability_and_minimize_profile_data():
    with setup_client() as client:
        owner_reg = client.post("/api/v1/auth/register", json={"email": "privacy-owner@example.edu", "password": "safe-password-123", "full_name": "Team Owner"})
        hidden_reg = client.post("/api/v1/auth/register", json={"email": "hidden-student@example.edu", "password": "safe-password-123", "full_name": "Hidden Student"})
        visible_reg = client.post("/api/v1/auth/register", json={"email": "visible-student@example.edu", "password": "safe-password-123", "full_name": "Visible Student"})
        owner = {"Authorization": f"Bearer {owner_reg.json()['access_token']}"}
        hidden = {"Authorization": f"Bearer {hidden_reg.json()['access_token']}"}
        visible = {"Authorization": f"Bearer {visible_reg.json()['access_token']}"}
        hidden_profile = client.get("/api/v1/students/me", headers=hidden).json()
        visible_profile = client.get("/api/v1/students/me", headers=visible).json()
        assert hidden_profile["is_discoverable"] is False
        assert visible_profile["is_discoverable"] is False
        assert client.put("/api/v1/students/me", headers=visible, json={"is_discoverable": True}).status_code == 200
        for headers in (hidden, visible):
            assert client.post("/api/v1/students/me/skills", headers=headers,
                               json={"name": "TeamSync Privacy Skill"}).status_code == 201
        team = client.post("/api/v1/teams", headers=owner, json={"name": "Opt in only", "project_description": "Find a designer", "required_skills": ["TeamSync Privacy Skill"]})
        recommendations = client.get("/api/v1/teams/recommendations", headers=owner,
                                     params={"team_id": team.json()["id"]})
        assert recommendations.status_code == 200
        assert [row["student_id"] for row in recommendations.json()] == [visible_profile["id"]]
        recommendation = recommendations.json()[0]
        assert {"student_id", "complementary_skills", "covered_requirements", "related_matches",
                "compatibility_score", "score_breakdown", "explanation"} == set(recommendation)
        assert "email" not in recommendation and "full_name" not in recommendation
        assert 0 <= recommendation["compatibility_score"] <= 100
        assert recommendation["complementary_skills"] == ["TeamSync Privacy Skill"]


def test_career_skill_gaps_are_personalized_recomputed_and_owner_scoped():
    with setup_client() as client:
        registration = client.post("/api/v1/auth/register", json={"email": "skill-gaps@example.edu",
            "password": "safe-password-123", "full_name": "Skill Gap Student"})
        other = client.post("/api/v1/auth/register", json={"email": "skill-gaps-other@example.edu",
            "password": "safe-password-123", "full_name": "Other Student"})
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        other_headers = {"Authorization": f"Bearer {other.json()['access_token']}"}
        first = client.post("/api/v1/career/goals", headers=headers, json={"target_role": "ML Engineer",
            "desired_skills": ["Machine Learning", "Python"]}).json()
        client.post("/api/v1/career/goals", headers=headers, json={"target_role": "Data Scientist",
            "desired_skills": ["Python"]})
        skill = client.post("/api/v1/students/me/skills", headers=headers,
                            json={"name": "machine learning engineer"})
        assert skill.status_code == 201
        analysis = client.get(f"/api/v1/career/goals/{first['id']}/skill-gaps", headers=headers)
        assert analysis.status_code == 200
        assert analysis.json()["transferable_skills"][0]["required_skill"] == "Machine Learning"
        assert analysis.json()["missing_skills"] == [{"skill": "Python", "priority": "HIGH", "active_goal_relevance_count": 2}]
        assert analysis.json()["evidence_to_strengthen"] == [{"required_skill": "Machine Learning", "profile_skill": "machine learning engineer"}]
        assert client.get(f"/api/v1/career/goals/{first['id']}/skill-gaps", headers=other_headers).status_code == 404
        profile_skills = client.get("/api/v1/students/me/skills", headers=headers).json()
        project = client.post("/api/v1/students/me/projects", headers=headers, json={
            "title": "Model evaluation notebook", "description": "Compare model performance",
            "skill_ids": [profile_skills[0]["skill_id"]]})
        assert project.status_code == 201
        refreshed = client.get("/api/v1/career/skill-gaps", headers=headers).json()
        assert refreshed[0]["evidence_to_strengthen"] == []
        assert len(refreshed) == 2


def test_team_recommendations_include_semantic_complement_and_shared_interest_without_pii():
    with setup_client() as client:
        owner_reg = client.post("/api/v1/auth/register", json={"email": "semantic-team-owner@example.edu",
            "password": "safe-password-123", "full_name": "Private Owner"})
        candidate_reg = client.post("/api/v1/auth/register", json={"email": "semantic-team-candidate@example.edu",
            "password": "safe-password-123", "full_name": "Private Candidate"})
        owner = {"Authorization": f"Bearer {owner_reg.json()['access_token']}"}
        candidate = {"Authorization": f"Bearer {candidate_reg.json()['access_token']}"}
        client.put("/api/v1/students/me", headers=owner, json={"interests": ["AI research"]})
        candidate_profile = client.get("/api/v1/students/me", headers=candidate).json()
        client.put("/api/v1/students/me", headers=candidate, json={"interests": ["AI research"], "is_discoverable": True})
        client.post("/api/v1/students/me/skills", headers=candidate, json={"name": "machine learning engineer"})
        team = client.post("/api/v1/teams", headers=owner, json={"name": "Research team",
            "project_description": "Create an AI research demo", "required_skills": ["machine learning"]}).json()
        result = client.get("/api/v1/teams/recommendations", headers=owner, params={"team_id": team["id"]})
        assert result.status_code == 200
        assert len(result.json()) == 1
        row = result.json()[0]
        assert row["student_id"] == candidate_profile["id"]
        assert row["covered_requirements"] == ["machine learning"]
        assert row["related_matches"][0]["student_skill"] == "machine learning engineer"
        assert row["score_breakdown"]["interest_alignment"] > 0
        assert "email" not in row and "full_name" not in row


def test_hybrid_internship_match_recalculates_after_evidence_profile_and_roadmap_progress():
    with setup_client() as client:
        job = Internship(title="Machine Learning Internship", organization="Research Lab", description="Study models",
                         eligible_branches=["Computer Science"], min_academic_year=2,
                         required_skills=["Machine Learning"], is_demo=True)
        with TestingSession() as db:
            db.add(job); db.commit(); job_id = job.id
        registration = client.post("/api/v1/auth/register", json={"email": "hybrid-match@example.edu",
            "password": "safe-password-123", "full_name": "Hybrid Match"})
        headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
        client.put("/api/v1/students/me", headers=headers, json={"interests": ["Machine Learning"]})
        client.post("/api/v1/students/me/skills", headers=headers, json={"name": "machine learning engineer"})
        goal = client.post("/api/v1/career/goals", headers=headers, json={"target_role": "Machine Learning Engineer",
            "desired_skills": ["Machine Learning"]}).json()
        roadmap = client.post("/api/v1/career/roadmap/generate", headers=headers,
                              params={"goal_id": goal["id"]}).json()
        first = client.post(f"/api/v1/matching/analyze/{job_id}", headers=headers).json()
        assert first["matching_method"] == "hybrid_exact_alias_tfidf_cosine"
        assert first["related_matches"][0]["student_skill"] == "machine learning engineer"
        assert first["eligibility_status"] == "INSUFFICIENT_INFORMATION"
        assert first["score_breakdown"]["completed_roadmap_progress"] == 0
        profile = client.get("/api/v1/students/me/skills", headers=headers).json()[0]
        project = client.post("/api/v1/students/me/projects", headers=headers, json={
            "title": "Model study", "description": "Evaluate a model", "skill_ids": [profile["skill_id"]]})
        assert project.status_code == 201
        client.put("/api/v1/students/me", headers=headers, json={"branch": "Computer Science", "academic_year": 2})
        updated = client.put(f"/api/v1/career/roadmap/tasks/{roadmap['tasks'][0]['id']}", headers=headers,
                             json={"status": "COMPLETED"})
        assert updated.status_code == 200
        second = client.post(f"/api/v1/matching/analyze/{job_id}", headers=headers).json()
        assert second["eligibility_status"] == "ELIGIBLE"
        assert second["evidence_supported_skills"] == ["machine learning engineer"]
        assert second["score_breakdown"]["completed_roadmap_progress"] == 100
        assert second["recommendation_score"] > first["recommendation_score"]
