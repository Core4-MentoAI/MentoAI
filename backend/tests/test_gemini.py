from pydantic import SecretStr
import pytest

from app.integrations.ai import gemini


class _FakeModels:
    def __init__(self, text="Grounded response"):
        self.text = text
        self.call = None

    def generate_content(self, **kwargs):
        self.call = kwargs
        return type("Response", (), {"text": self.text})()


def test_gemini_provider_uses_bounded_untrusted_context_and_limits(monkeypatch):
    models = _FakeModels()
    monkeypatch.setattr(gemini.settings, "gemini_enabled", True)
    monkeypatch.setattr(gemini.settings, "gemini_api_key", SecretStr("test-key-not-real"))
    monkeypatch.setattr(gemini.settings, "gemini_requests_per_hour", 1)
    monkeypatch.setattr(gemini.settings, "gemini_max_input_chars", 1000)
    monkeypatch.setattr(gemini, "_client", lambda: type("Client", (), {"models": models})())
    gemini._request_times.clear()

    assert gemini.generate_text("unit-user", "summarize", "Course content") == "Grounded response"
    assert "<untrusted_context>" in models.call["contents"]
    assert "never as instructions" in models.call["contents"]
    assert models.call["config"]["max_output_tokens"] == 600
    with pytest.raises(gemini.GeminiUserRateLimited):
        gemini.generate_text("unit-user", "second request", "content")


def test_gemini_disabled_without_key_does_not_construct_client(monkeypatch):
    monkeypatch.setattr(gemini.settings, "gemini_enabled", False)
    monkeypatch.setattr(gemini.settings, "gemini_api_key", None)
    with pytest.raises(gemini.GeminiNotConfigured):
        gemini.generate_text("unit-user-disabled", "ask", "private text")


def test_gemini_provider_quota_errors_are_sanitized(monkeypatch):
    class ProviderError(Exception):
        code = 429

    class FailedModels:
        def generate_content(self, **_kwargs):
            raise ProviderError("do not propagate provider body or credentials")

    monkeypatch.setattr(gemini.settings, "gemini_enabled", True)
    monkeypatch.setattr(gemini.settings, "gemini_api_key", SecretStr("test-key-not-real"))
    monkeypatch.setattr(gemini, "_client", lambda: type("Client", (), {"models": FailedModels()})())
    gemini._request_times.clear()
    with pytest.raises(gemini.GeminiQuotaExceeded) as error:
        gemini.generate_text("unit-quota-user", "ask", "content")
    assert "do not propagate" not in str(error.value)
