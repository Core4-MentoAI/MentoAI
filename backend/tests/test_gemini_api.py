from app.integrations.ai.gemini import GeminiQuotaExceeded, GeminiUnavailable
from app.main import app
from tests.test_api import setup_client


def _register(client, email, name):
    response = client.post("/api/v1/auth/register", json={
        "email": email, "password": "safe-password-123", "full_name": name,
    })
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_document_ai_routes_are_owner_scoped_and_grounded_in_extracted_text(monkeypatch):
    with setup_client() as client:
        owner = _register(client, "gemini-doc-owner@example.edu", "Owner")
        other = _register(client, "gemini-doc-other@example.edu", "Other")
        uploaded = client.post("/api/v1/documents/upload", headers=owner,
                               files={"file": ("lesson.txt", b"Photosynthesis uses light energy.", "text/plain")})
        assert uploaded.status_code == 201
        seen = []
        monkeypatch.setattr("app.api.is_gemini_available", lambda: True)
        monkeypatch.setattr("app.api._ai_text", lambda user, task, context: seen.append((user, task, context)) or "The document says photosynthesis uses light energy.")
        doc_id = uploaded.json()["id"]
        answer = client.post(f"/api/v1/documents/{doc_id}/ask", headers=owner,
                             json={"question": "What powers photosynthesis?"})
        assert answer.status_code == 200 and answer.json()["provider"] == "gemini"
        assert "Photosynthesis uses light energy." in seen[0][2]
        assert answer.json()["supported"] is True
        assert client.post(f"/api/v1/documents/{doc_id}/ask", headers=other,
                           json={"question": "What does it say?"}).status_code == 404
        summary = client.post(f"/api/v1/documents/{doc_id}/summarize", headers=owner)
        assert summary.status_code == 200 and summary.json()["provider"] == "gemini"
        skills = client.post(f"/api/v1/documents/{doc_id}/skills/explain", headers=owner)
        assert skills.status_code == 200 and skills.json()["provider"] == "gemini"
        assert "never verify" in skills.json()["notice"]
        assert client.post(f"/api/v1/documents/{doc_id}/skills/explain", headers=other).status_code == 404
    app.dependency_overrides.clear()


def test_document_question_reports_unavailable_provider_and_sanitized_errors(monkeypatch):
    with setup_client() as client:
        owner = _register(client, "gemini-fallback@example.edu", "Owner")
        uploaded = client.post("/api/v1/documents/upload", headers=owner,
                               files={"file": ("lesson.txt", b"Cell notes", "text/plain")})
        doc_id = uploaded.json()["id"]
        unavailable = client.post(f"/api/v1/documents/{doc_id}/ask", headers=owner,
                                  json={"question": "Explain"})
        assert unavailable.status_code == 200
        assert unavailable.json()["supported"] is False
        monkeypatch.setattr("app.api.is_gemini_available", lambda: True)
        monkeypatch.setattr("app.api.generate_text", lambda *_args, **_kwargs: (_ for _ in ()).throw(GeminiQuotaExceeded("quota")))
        limited = client.post(f"/api/v1/documents/{doc_id}/ask", headers=owner,
                              json={"question": "Explain"})
        assert limited.status_code == 429
        monkeypatch.setattr("app.api.generate_text", lambda *_args, **_kwargs: (_ for _ in ()).throw(GeminiUnavailable("down")))
        failed = client.post(f"/api/v1/documents/{doc_id}/ask", headers=owner,
                             json={"question": "Explain"})
        assert failed.status_code == 503
    app.dependency_overrides.clear()


def test_career_and_skill_guidance_keep_deterministic_fallback_and_ownership():
    with setup_client() as client:
        owner = _register(client, "gemini-career-owner@example.edu", "Owner")
        outsider = _register(client, "gemini-career-outsider@example.edu", "Outsider")
        goal = client.post("/api/v1/career/goals", headers=owner,
                           json={"target_role": "Data Analyst", "desired_skills": ["SQL"]}).json()
        guidance = client.post(f"/api/v1/career/goals/{goal['id']}/guidance", headers=owner)
        assert guidance.status_code == 200
        assert guidance.json()["provider"] == "deterministic_baseline"
        assert "SQL" in guidance.json()["guidance"]
        assert client.post(f"/api/v1/career/goals/{goal['id']}/guidance", headers=outsider).status_code == 404
        passport = client.post("/api/v1/students/me/skills/guidance", headers=owner)
        assert passport.status_code == 200
        assert passport.json()["provider"] == "deterministic_baseline"
        assert "never verify" in passport.json()["notice"]
    app.dependency_overrides.clear()


def test_gemini_team_explanation_requires_owner_and_opt_in_recommendation(monkeypatch):
    with setup_client() as client:
        owner = _register(client, "gemini-team-owner@example.edu", "Owner")
        outsider = _register(client, "gemini-team-outsider@example.edu", "Outsider")
        candidate = _register(client, "gemini-team-candidate@example.edu", "Candidate")
        candidate_id = client.get("/api/v1/students/me", headers=candidate).json()["id"]
        client.put("/api/v1/students/me", headers=candidate, json={"is_discoverable": True})
        client.post("/api/v1/students/me/skills", headers=candidate, json={"name": "Team API Skill"})
        team = client.post("/api/v1/teams", headers=owner, json={"name": "AI team", "project_description": "Build a demo", "required_skills": ["Team API Skill"]}).json()
        monkeypatch.setattr("app.api._ai_text", lambda _user, _task, context: "The opted-in candidate could implement the API integration.")
        result = client.post(f"/api/v1/teams/{team['id']}/recommendations/{candidate_id}/explain", headers=owner)
        assert result.status_code == 200 and result.json()["provider"] == "gemini"
        assert "Candidate" not in result.json()["guidance"]
        assert client.post(f"/api/v1/teams/{team['id']}/recommendations/{candidate_id}/explain", headers=outsider).status_code == 404
        client.put("/api/v1/students/me", headers=candidate, json={"is_discoverable": False})
        assert client.post(f"/api/v1/teams/{team['id']}/recommendations/{candidate_id}/explain", headers=owner).status_code == 404
    app.dependency_overrides.clear()
