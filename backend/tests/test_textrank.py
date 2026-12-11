from app.nlp.tokenizer import split_sentences
from app.services.summarizers.base import word_budget
from app.services.text_stats import count_words
from app.services.summarizers.textrank import TextRankSummarizer
from tests.sample_texts import ARTICLE

summarizer = TextRankSummarizer()


def test_every_sentence_gets_a_score_between_zero_and_one():
    sentences = split_sentences(ARTICLE)
    ranked = summarizer.rank(sentences, ratio=30)

    assert [s.text for s in ranked] == sentences
    assert all(0 <= s.score <= 1 for s in ranked)
    assert max(s.score for s in ranked) == 1


def test_summary_stays_within_word_budget():
    sentences = split_sentences(ARTICLE)

    for ratio in (10, 30, 60):
        ranked = summarizer.rank(sentences, ratio)
        used = sum(count_words(s.text) for s in ranked if s.selected)
        assert 0 < used <= word_budget(sentences, ratio)


def test_skipped_better_sentences_do_not_fit_budget():
    sentences = split_sentences(ARTICLE)
    ranked = summarizer.rank(sentences, ratio=30)
    used = sum(count_words(s.text) for s in ranked if s.selected)
    lowest_selected = min(s.score for s in ranked if s.selected)
    budget = word_budget(sentences, 30)

    for s in ranked:
        if not s.selected and s.score > lowest_selected:
            assert used + count_words(s.text) > budget


def test_single_sentence_is_its_own_summary():
    ranked = summarizer.rank(["Ovo je jedina rečenica."], ratio=10)

    assert len(ranked) == 1
    assert ranked[0].selected
