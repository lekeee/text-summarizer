from fastapi.testclient import TestClient

from app.main import app
from app.services.summarizers import registry

client = TestClient(app)


def test_health():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_llm_method_is_unavailable_without_api_key(monkeypatch):
    monkeypatch.delitem(registry.SUMMARIZERS, "llm", raising=False)

    response = client.get("/api/methods")
    methods = response.json()

    assert response.status_code == 200
    assert [m["id"] for m in methods] == ["textrank", "submodular", "llm"]
    assert [m["id"] for m in methods if m["available"]] == ["textrank", "submodular"]
    assert methods[2]["kind"] == "apstraktivni"


def test_llm_method_is_available_when_configured(monkeypatch):
    monkeypatch.setitem(registry.SUMMARIZERS, "llm", object())

    methods = client.get("/api/methods").json()

    assert all(m["available"] for m in methods)
