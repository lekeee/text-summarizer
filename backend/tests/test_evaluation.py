import json

import pytest
from fastapi.testclient import TestClient

from app.api import evaluation
from app.main import app
from evaluation.baselines import LeadSummarizer, RandomSummarizer
from evaluation.report import count_wins, holm
from tests.sample_texts import ARTICLE

client = TestClient(app)

SENTENCES = [f"Rečenica broj {i}." for i in range(10)]


def selected(ranked) -> list[int]:
    return [sentence.index for sentence in ranked if sentence.selected]


def test_lead_takes_first_sentences():
    assert selected(LeadSummarizer().rank(SENTENCES, 30)) == [0, 1, 2]


def test_random_is_repeatable_for_same_seed():
    first = selected(RandomSummarizer(seed=1).rank(SENTENCES, 30))

    assert len(first) == 3
    assert first == selected(RandomSummarizer(seed=1).rank(SENTENCES, 30))


def test_holm_correction():
    assert holm([0.01, 0.04, 0.03]) == pytest.approx([0.03, 0.06, 0.06])


def test_wins_respect_metric_direction():
    assert count_wins([0.5, 0.2, 0.3], [0.4, 0.3, 0.3], higher_is_better=True) == {"wins": 1, "losses": 1, "ties": 1}
    assert count_wins([0.1], [0.4], higher_is_better=False) == {"wins": 1, "losses": 0, "ties": 0}


def test_evaluation_endpoint_returns_saved_results(tmp_path, monkeypatch):
    results = tmp_path / "evaluation.json"
    results.write_text(json.dumps({"reference_ratio": 30}), encoding="utf-8")
    monkeypatch.setattr(evaluation, "RESULTS_FILE", results)

    response = client.get("/api/evaluation")

    assert response.status_code == 200
    assert response.json() == {"reference_ratio": 30}


def test_evaluation_endpoint_without_results(tmp_path, monkeypatch):
    monkeypatch.setattr(evaluation, "RESULTS_FILE", tmp_path / "missing.json")

    assert client.get("/api/evaluation").status_code == 404


def test_summarize_response_contains_quality():
    response = client.post("/api/summarize", json={"text": ARTICLE, "method": "submodular", "ratio": 30})
    quality = response.json()["quality"]

    assert 0 <= quality["redundancy"] <= 1
    assert 0 < quality["coverage"] <= 1
    assert quality["novel_bigrams"] == 0
