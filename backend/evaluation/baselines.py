import random

from app.services.summarizers.base import RankedSentence, build_ranking, sentences_to_keep


class LeadSummarizer:
    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]:
        keep = sentences_to_keep(len(sentences), ratio)
        scores = [float(len(sentences) - i) for i in range(len(sentences))]
        return build_ranking(sentences, scores, set(range(keep)))


class RandomSummarizer:
    def __init__(self, seed: int):
        self._random = random.Random(seed)

    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]:
        keep = sentences_to_keep(len(sentences), ratio)
        chosen = set(self._random.sample(range(len(sentences)), keep))
        scores = [1.0 if i in chosen else 0.0 for i in range(len(sentences))]
        return build_ranking(sentences, scores, chosen)
