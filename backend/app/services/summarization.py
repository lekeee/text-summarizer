from time import perf_counter

from app.config import settings
from app.nlp.tokenizer import split_sentences
from app.nlp.transliteration import cyrillic_to_latin
from app.schemas.summarize import SentenceScore, SummarizeResponse, SummaryQuality, SummaryStats
from app.services.metrics import summary_quality
from app.services.summarizers.base import AbstractiveSummarizer, SummarizationError, build_ranking
from app.services.summarizers.registry import get_summarizer
from app.services.text_stats import count_words, estimate_pages

__all__ = ["SummarizationError", "summarize_text"]


def summarize_text(text: str, method: str, ratio: int) -> SummarizeResponse:
    summarizer = get_summarizer(method)
    if summarizer is None:
        raise SummarizationError(f"Metod „{method}“ nije dostupan.")

    text = cyrillic_to_latin(text)
    original_words = count_words(text)
    if estimate_pages(original_words) > settings.max_pages:
        raise SummarizationError(f"Tekst je duži od {settings.max_pages} strana.")

    sentences = split_sentences(text)
    started = perf_counter()

    if isinstance(summarizer, AbstractiveSummarizer):
        summary = cyrillic_to_latin(summarizer.summarize(text, ratio))
        ranked = build_ranking(sentences, [0.0] * len(sentences), set())
        summary_sentences = len(split_sentences(summary))
    else:
        ranked = summarizer.rank(sentences, ratio)
        summary = " ".join(sentence.text for sentence in ranked if sentence.selected)
        summary_sentences = sum(sentence.selected for sentence in ranked)

    elapsed_ms = round((perf_counter() - started) * 1000)

    return SummarizeResponse(
        method=method,
        ratio=ratio,
        summary=summary,
        sentences=[SentenceScore(**vars(sentence)) for sentence in ranked],
        stats=SummaryStats(
            original_words=original_words,
            summary_words=count_words(summary),
            original_sentences=len(ranked),
            summary_sentences=summary_sentences,
        ),
        quality=SummaryQuality(**vars(summary_quality(text, summary))),
        elapsed_ms=elapsed_ms,
    )
