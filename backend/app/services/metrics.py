from collections import Counter
from dataclasses import dataclass

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.nlp.stemmer import stem
from app.nlp.stopwords import load_stopwords
from app.nlp.tokenizer import PARAGRAPH_BREAK, split_sentences, split_words

MIN_SECTIONS = 3
SECTION_SIZE = 5


@dataclass(frozen=True)
class SummaryQuality:
    redundancy: float
    coverage: float
    novel_bigrams: float


def tokens(text: str, stemmed: bool = True) -> list[str]:
    words = split_words(text)
    return [stem(word) for word in words] if stemmed else words


def ngrams(words: list[str], n: int) -> Counter:
    return Counter(zip(*(words[i:] for i in range(n))))


def f1_score(overlap: int, candidate_total: int, reference_total: int) -> float:
    if not overlap:
        return 0.0
    precision = overlap / candidate_total
    recall = overlap / reference_total
    return 2 * precision * recall / (precision + recall)


def rouge_n(candidate: str, reference: str, n: int, stemmed: bool = True) -> float:
    candidate_ngrams = ngrams(tokens(candidate, stemmed), n)
    reference_ngrams = ngrams(tokens(reference, stemmed), n)
    overlap = sum((candidate_ngrams & reference_ngrams).values())
    return f1_score(overlap, sum(candidate_ngrams.values()), sum(reference_ngrams.values()))


def rouge_l(candidate: str, reference: str, stemmed: bool = True) -> float:
    candidate_words = tokens(candidate, stemmed)
    reference_words = tokens(reference, stemmed)
    return f1_score(lcs_length(candidate_words, reference_words), len(candidate_words), len(reference_words))


def lcs_length(first: list[str], second: list[str]) -> int:
    previous = [0] * (len(second) + 1)
    for word in first:
        current = [0]
        for j, other in enumerate(second):
            current.append(previous[j] + 1 if word == other else max(previous[j + 1], current[j]))
        previous = current
    return previous[-1]


def split_sections(text: str) -> list[list[str]]:
    paragraphs = [sentences for sentences in map(split_sentences, PARAGRAPH_BREAK.split(text)) if sentences]
    if len(paragraphs) >= MIN_SECTIONS:
        return paragraphs

    sentences = [sentence for paragraph in paragraphs for sentence in paragraph]
    return [sentences[i:i + SECTION_SIZE] for i in range(0, len(sentences), SECTION_SIZE)]


def summary_quality(original: str, summary: str) -> SummaryQuality:
    sections = split_sections(original)
    original_sentences = [sentence for section in sections for sentence in section]
    section_of = [index for index, section in enumerate(sections) for _ in section]
    summary_sentences = split_sentences(summary)

    vectors = sentence_vectors(original_sentences + summary_sentences)
    source = vectors[:len(original_sentences)]
    picked = vectors[len(original_sentences):]

    return SummaryQuality(
        redundancy=round(redundancy(picked), 4),
        coverage=round(coverage(picked, source, section_of, len(sections)), 4),
        novel_bigrams=round(novel_bigrams(original, summary), 4),
    )


def sentence_vectors(sentences: list[str]):
    stopwords = load_stopwords()
    terms = [[stem(word) for word in split_words(sentence) if word not in stopwords] for sentence in sentences]
    if not any(terms):
        return np.zeros((len(sentences), 1))
    return TfidfVectorizer(analyzer=lambda words: words).fit_transform(terms)


def redundancy(vectors) -> float:
    if vectors.shape[0] < 2:
        return 0.0
    similarity = cosine_similarity(vectors)
    upper = np.triu_indices(vectors.shape[0], k=1)
    return float(similarity[upper].mean())


def coverage(picked, source, section_of: list[int], section_count: int) -> float:
    if picked.shape[0] == 0 or section_count == 0:
        return 0.0
    similarity = cosine_similarity(picked, source)
    matched = similarity.max(axis=1) > 0
    covered = {section_of[index] for index in similarity.argmax(axis=1)[matched]}
    return len(covered) / section_count


def sentence_bigrams(text: str) -> set[tuple[str, ...]]:
    return {bigram for sentence in split_sentences(text) for bigram in ngrams(tokens(sentence, stemmed=False), 2)}


def novel_bigrams(original: str, summary: str) -> float:
    summary_bigrams = sentence_bigrams(summary)
    if not summary_bigrams:
        return 0.0
    return len(summary_bigrams - sentence_bigrams(original)) / len(summary_bigrams)
