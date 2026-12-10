import csv
import json
import sys
import time
from dataclasses import asdict
from pathlib import Path
from statistics import mean
from time import perf_counter

from app.config import settings
from app.nlp.tokenizer import split_sentences
from app.nlp.transliteration import cyrillic_to_latin
from app.services.metrics import rouge_l, rouge_n, summary_quality
from app.services.summarizers.base import SummarizationError, Summarizer
from app.services.summarizers.registry import SUMMARIZERS
from app.services.text_stats import count_words
from evaluation.baselines import LeadSummarizer, RandomSummarizer
from evaluation.report import METHODS, build_report

ROOT = Path(__file__).parent
DATA = ROOT / "data"
OUTPUTS = ROOT / "outputs"
RESULTS = ROOT / "results"

RATIOS = (10, 30, 50)
REFERENCE_RATIO = 30
RANDOM_SEEDS = range(10)
LLM_PAUSE_SECONDS = 5
LLM_RETRY_SECONDS = 60
LLM_ATTEMPTS = 4

FIELDS = [
    "document", "method", "ratio", "words", "length_ratio",
    "rouge1", "rouge2", "rougeL", "rouge1_raw",
    "redundancy", "coverage", "novel_bigrams", "elapsed_ms",
]


def extract(summarizer: Summarizer, text: str, ratio: int) -> tuple[str, float]:
    started = perf_counter()
    ranked = summarizer.rank(split_sentences(text), ratio)
    elapsed_ms = (perf_counter() - started) * 1000
    return " ".join(sentence.text for sentence in ranked if sentence.selected), elapsed_ms


def abstract(document: str, text: str, ratio: int) -> tuple[str, float]:
    cache = OUTPUTS / "llm" / str(ratio) / f"{document}.json"
    if cache.exists():
        saved = json.loads(cache.read_text(encoding="utf-8"))
        return saved["summary"], saved["elapsed_ms"]

    summary, elapsed_ms = call_llm(text, ratio)
    cache.parent.mkdir(parents=True, exist_ok=True)
    cache.write_text(json.dumps({"summary": summary, "elapsed_ms": elapsed_ms}, ensure_ascii=False), encoding="utf-8")
    time.sleep(LLM_PAUSE_SECONDS)
    return summary, elapsed_ms


def call_llm(text: str, ratio: int) -> tuple[str, float]:
    llm = SUMMARIZERS.get("llm")
    if llm is None:
        sys.exit("LLM_API_KEY nije podešen u backend/.env.")

    for attempt in range(1, LLM_ATTEMPTS + 1):
        try:
            started = perf_counter()
            summary = cyrillic_to_latin(llm.summarize(text, ratio))
            return summary, (perf_counter() - started) * 1000
        except SummarizationError as error:
            if attempt == LLM_ATTEMPTS:
                raise
            print(f"    {error} Novi pokušaj za {LLM_RETRY_SECONDS} s.", flush=True)
            time.sleep(LLM_RETRY_SECONDS)


def summarize(method: str, document: str, text: str, ratio: int) -> list[tuple[str, float]]:
    if method == "lead":
        return [extract(LeadSummarizer(), text, ratio)]
    if method == "random":
        return [extract(RandomSummarizer(seed), text, ratio) for seed in RANDOM_SEEDS]
    if method == "llm":
        return [abstract(document, text, ratio)]
    return [extract(SUMMARIZERS[method], text, ratio)]


def score(text: str, reference: str, summary: str, elapsed_ms: float, ratio: int) -> dict:
    words = count_words(summary)
    row = {
        "words": words,
        "length_ratio": round(words / count_words(text), 4),
        **asdict(summary_quality(text, summary)),
        "elapsed_ms": round(elapsed_ms, 2),
    }
    if ratio == REFERENCE_RATIO:
        row |= {
            "rouge1": round(rouge_n(summary, reference, 1), 4),
            "rouge2": round(rouge_n(summary, reference, 2), 4),
            "rougeL": round(rouge_l(summary, reference), 4),
            "rouge1_raw": round(rouge_n(summary, reference, 1, stemmed=False), 4),
        }
    return row


def average(scores: list[dict]) -> dict:
    return {key: round(mean(score[key] for score in scores), 4) for key in scores[0]}


def save_summary(method: str, ratio: int, document: str, summary: str) -> None:
    path = OUTPUTS / method / str(ratio) / f"{document}.txt"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(summary + "\n", encoding="utf-8")


def load_documents() -> list[dict]:
    titles = json.loads((DATA / "titles.json").read_text(encoding="utf-8"))
    documents = []
    for path in sorted((DATA / "texts").glob("*.txt")):
        text = path.read_text(encoding="utf-8").strip()
        documents.append({
            "id": path.stem,
            "title": titles[path.stem],
            "words": count_words(text),
            "text": text,
            "reference": (DATA / "references" / path.name).read_text(encoding="utf-8").strip(),
        })
    return documents


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    documents = load_documents()
    rows = []

    for document in documents:
        print(document["title"], flush=True)
        for ratio in RATIOS:
            for method in [method["id"] for method in METHODS]:
                summaries = summarize(method, document["id"], document["text"], ratio)
                save_summary(method, ratio, document["id"], summaries[0][0])
                scores = [score(document["text"], document["reference"], *summary, ratio) for summary in summaries]
                rows.append({"document": document["id"], "method": method, "ratio": ratio, **average(scores)})
                print(f"  {ratio}% {method}", flush=True)

    for document in documents:
        document["summaries"] = {
            method["id"]: (OUTPUTS / method["id"] / str(REFERENCE_RATIO) / f"{document['id']}.txt")
            .read_text(encoding="utf-8")
            .strip()
            for method in METHODS
        }

    RESULTS.mkdir(exist_ok=True)
    with open(RESULTS / "results.csv", "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)

    report = build_report(rows, documents, REFERENCE_RATIO, RATIOS)
    report["llm_model"] = settings.llm_model
    (RESULTS / "evaluation.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Rezultati su sačuvani u {RESULTS.relative_to(ROOT.parent)}.")


if __name__ == "__main__":
    main()
