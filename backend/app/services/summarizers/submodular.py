import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.nlp.stemmer import stem
from app.nlp.stopwords import load_stopwords
from app.nlp.tokenizer import split_words
from app.services.summarizers.base import RankedSentence, build_ranking, word_budget
from app.services.text_stats import count_words


class SubmodularSummarizer:
    def __init__(self, saturation: float = 5, diversity_weight: float = 6, cluster_ratio: float = 0.2):
        self.saturation = saturation
        self.diversity_weight = diversity_weight
        self.cluster_ratio = cluster_ratio
        self._stopwords = load_stopwords()

    def rank(self, sentences: list[str], ratio: int) -> list[RankedSentence]:
        vectors = self._tfidf_vectors(sentences)
        similarity = cosine_similarity(vectors)
        clusters = self._cluster(vectors)
        lengths = np.array([count_words(sentence) for sentence in sentences])
        scores, selected = self._greedy_select(similarity, clusters, lengths, word_budget(sentences, ratio))
        return build_ranking(sentences, scores, selected)

    def _terms(self, sentence: str) -> list[str]:
        return [stem(word) for word in split_words(sentence) if word not in self._stopwords]

    def _tfidf_vectors(self, sentences: list[str]):
        terms = [self._terms(sentence) for sentence in sentences]
        if not any(terms):
            return np.zeros((len(sentences), 1))
        return TfidfVectorizer(analyzer=lambda words: words).fit_transform(terms) #ne deli tekst sam, vec je sredjen

    def _cluster(self, vectors) -> np.ndarray:
        count = vectors.shape[0]
        cluster_count = max(1, round(count * self.cluster_ratio))
        if cluster_count == 1:
            return np.zeros(count, dtype=int)
        return KMeans(n_clusters=cluster_count, n_init=10, random_state=0).fit_predict(vectors)

    def _greedy_select(
        self, similarity: np.ndarray, clusters: np.ndarray, lengths: np.ndarray, budget: int
    ) -> tuple[list[float], set[int]]:
        count = len(similarity)
        alpha = min(1.0, self.saturation / count)
        limit = alpha * similarity.sum(axis=1)
        reward = similarity.mean(axis=1) #prosek svakog reda

        coverage = np.zeros(count)
        cluster_reward = np.zeros(clusters.max() + 1)

        def gains() -> np.ndarray:
            covered = np.minimum(coverage, limit).sum()
            coverage_gain = np.minimum(coverage[:, None] + similarity, limit[:, None]).sum(axis=0) - covered
            current = cluster_reward[clusters]
            diversity_gain = np.sqrt(current + reward) - np.sqrt(current)
            return coverage_gain + self.diversity_weight * diversity_gain

        scores = np.zeros(count)
        selected: list[int] = []
        used = 0

        while len(selected) < count:
            candidates = gains()
            candidates[selected] = -np.inf
            if selected:
                candidates[(lengths == 0) | (used + lengths > budget)] = -np.inf
            best = int(np.argmax(candidates))
            if candidates[best] == -np.inf:
                break
            used += lengths[best]
            scores[best] = candidates[best]
            selected.append(best)
            coverage += similarity[:, best]
            cluster_reward[clusters[best]] += reward[best]

        skipped = [i for i in range(count) if i not in selected]
        scores[skipped] = gains()[skipped]
        return scores.tolist(), set(selected)
