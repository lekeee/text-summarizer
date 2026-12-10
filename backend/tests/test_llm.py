import json

import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.summarizers import registry
from app.services.summarizers.base import SummarizationError
from app.services.summarizers.llm import LlmSummarizer, clean_summary, target_length
from tests.sample_texts import ARTICLE

client = TestClient(app)

BASE_URL = "https://llm.test/v1beta/openai/"


def completion(content: str) -> dict:
    return {"choices": [{"message": {"role": "assistant", "content": content}}]}


def make_summarizer(handler) -> LlmSummarizer:
    return LlmSummarizer(
        api_key="test-key",
        base_url=BASE_URL,
        model="test-model",
        timeout_seconds=5,
        transport=httpx.MockTransport(handler),
    )


@pytest.fixture
def use_llm(monkeypatch):
    def install(handler):
        monkeypatch.setitem(registry.SUMMARIZERS, "llm", make_summarizer(handler))

    return install


def test_target_length_is_ratio_of_words_with_tolerance():
    assert target_length(600, 30) == (162, 198)
    assert target_length(3, 10) == (1, 1)


def test_clean_summary_removes_intro_and_markdown():
    assert clean_summary("Evo sažetka teksta:\n**Beograd** je  glavni grad.") == "Beograd je glavni grad."
    assert clean_summary("Sažetak: Prva rečenica.\n\n\n\nDruga.") == "Prva rečenica.\n\nDruga."


def test_request_contains_model_prompt_and_target_length():
    requests = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return httpx.Response(200, json=completion("Kratak sažetak."))

    summary = make_summarizer(handler).summarize("Reč " * 100, 30)
    payload = json.loads(requests[0].content)

    assert summary == "Kratak sažetak."
    assert str(requests[0].url) == BASE_URL + "chat/completions"
    assert requests[0].headers["Authorization"] == "Bearer test-key"
    assert payload["model"] == "test-model"
    assert [message["role"] for message in payload["messages"]] == ["system", "user"]
    assert "između 27 i 33 reči" in payload["messages"][1]["content"]
    assert "<dokument>\nReč" in payload["messages"][1]["content"]


@pytest.mark.parametrize(
    ("status", "message"),
    [(400, "odbio zahtev"), (401, "API ključ"), (404, "LLM_MODEL"), (429, "limit"), (500, "(500)")],
)
def test_http_errors_become_serbian_messages(status, message):
    summarizer = make_summarizer(lambda request: httpx.Response(status, json={"error": {}}))

    with pytest.raises(SummarizationError, match=message):
        summarizer.summarize(ARTICLE, 30)


def test_network_error_and_timeout_are_reported():
    def offline(request):
        raise httpx.ConnectError("offline", request=request)

    def slow(request):
        raise httpx.ReadTimeout("slow", request=request)

    with pytest.raises(SummarizationError, match="nije dostupan"):
        make_summarizer(offline).summarize(ARTICLE, 30)
    with pytest.raises(SummarizationError, match="na vreme"):
        make_summarizer(slow).summarize(ARTICLE, 30)


@pytest.mark.parametrize("body", [completion(""), completion("**  **"), {"choices": []}])
def test_empty_answer_is_rejected(body):
    summarizer = make_summarizer(lambda request: httpx.Response(200, json=body))

    with pytest.raises(SummarizationError, match="nije vratio sažetak"):
        summarizer.summarize(ARTICLE, 30)


def test_summarize_api_returns_llm_summary_without_selected_sentences(use_llm):
    use_llm(lambda request: httpx.Response(200, json=completion("Prva rečenica sažetka. Druga rečenica sažetka.")))

    response = client.post("/api/summarize", json={"text": ARTICLE, "method": "llm", "ratio": 30})
    body = response.json()

    assert response.status_code == 200
    assert body["summary"] == "Prva rečenica sažetka. Druga rečenica sažetka."
    assert body["stats"]["summary_sentences"] == 2
    assert body["stats"]["summary_words"] == 6
    assert body["stats"]["original_sentences"] == 13
    assert not any(sentence["selected"] for sentence in body["sentences"])


def test_summarize_api_returns_llm_error_as_bad_request(use_llm):
    use_llm(lambda request: httpx.Response(429, json={"error": {}}))

    response = client.post("/api/summarize", json={"text": ARTICLE, "method": "llm"})

    assert response.status_code == 400
    assert "limit" in response.json()["detail"]
