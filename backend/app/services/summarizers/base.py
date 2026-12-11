from collections.abc import Iterable
from dataclasses import dataclass
from typing import Protocol, runtime_checkable

from app.services.text_stats import count_words


class SummarizationError(Exception):
    pass


@dataclass(frozen=True)
class RankedSentence:
    index: int
    text: str
    score: float
    selected: bool


class Summarizer(Protocol):
    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]: ...


@runtime_checkable
class AbstractiveSummarizer(Protocol):
    def summarize(self, text: str, ratio: int) -> str: ...


def word_budget(sentences: list[str], ratio: int) -> int:
    return max(1, round(sum(count_words(sentence) for sentence in sentences) * ratio / 100))


def fill_budget(sentences: list[str], order: Iterable[int], ratio: int) -> set[int]:
    budget = word_budget(sentences, ratio)
    chosen: set[int] = set()
    used = 0
    for index in order:
        words = count_words(sentences[index])
        if not chosen or 0 < words <= budget - used:
            chosen.add(index)
            used += words
    return chosen


def select_best(sentences: list[str], scores: list[float], ratio: int) -> list[RankedSentence]:
    order = sorted(range(len(sentences)), key=lambda i: scores[i], reverse=True)
    return build_ranking(sentences, scores, fill_budget(sentences, order, ratio))


def build_ranking(sentences: list[str], scores: list[float], selected: set[int]) -> list[RankedSentence]:
    top_score = max(scores, default=0) or 1

    return [
        RankedSentence(
            index=i,
            text=sentence,
            score=round(scores[i] / top_score, 4),
            selected=i in selected,
        )
        for i, sentence in enumerate(sentences)
    ]
