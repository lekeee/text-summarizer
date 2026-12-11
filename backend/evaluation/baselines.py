import random

from app.services.summarizers.base import RankedSentence, build_ranking, fill_budget


class LeadSummarizer:
    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]:
        scores = [float(len(sentences) - i) for i in range(len(sentences))]
        return build_ranking(sentences, scores, fill_budget(sentences, range(len(sentences)), ratio))


class RandomSummarizer:
    def __init__(self, seed: int):
        self._random = random.Random(seed)

    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]:
        order = self._random.sample(range(len(sentences)), len(sentences))
        chosen = fill_budget(sentences, order, ratio)
        scores = [1.0 if i in chosen else 0.0 for i in range(len(sentences))]
        return build_ranking(sentences, scores, chosen)
