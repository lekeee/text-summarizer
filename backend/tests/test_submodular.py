from app.nlp.tokenizer import split_sentences
from app.services.summarizers.base import word_budget
from app.services.text_stats import count_words
from app.services.summarizers.submodular import SubmodularSummarizer
from app.services.summarizers.textrank import TextRankSummarizer
from tests.sample_texts import ARTICLE

summarizer = SubmodularSummarizer()

PARAPHRASE = (
    "Ekstraktivne metode kao što je TextRank predstavljaju tekst kao graf "
    "čiji su čvorovi rečenice povezane po sličnosti."
)


def selected_indexes(ranked):
    return {s.index for s in ranked if s.selected}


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


def test_selected_sentences_have_highest_scores():
    ranked = summarizer.rank(split_sentences(ARTICLE), ratio=30)
    lowest_selected = min(s.score for s in ranked if s.selected)
    highest_skipped = max(s.score for s in ranked if not s.selected)

    assert lowest_selected >= highest_skipped


def test_same_text_always_gives_same_summary():
    sentences = split_sentences(ARTICLE)

    assert summarizer.rank(sentences, 30) == summarizer.rank(sentences, 30)


def test_does_not_pick_two_sentences_that_say_the_same_thing():
    sentences = split_sentences(ARTICLE)
    original = sentences.index(next(s for s in sentences if s.startswith("Ekstraktivne metode")))
    sentences.insert(original, PARAPHRASE)
    pair = {original, original + 1}

    textrank_choice = selected_indexes(TextRankSummarizer().rank(sentences, ratio=30))
    submodular_choice = selected_indexes(summarizer.rank(sentences, ratio=30))

    assert pair <= textrank_choice
    assert len(pair & submodular_choice) <= 1


def test_single_sentence_is_its_own_summary():
    ranked = summarizer.rank(["Ovo je jedina rečenica."], ratio=10)

    assert len(ranked) == 1
    assert ranked[0].selected


def test_sentences_without_words_do_not_break_ranking():
    ranked = summarizer.rank(["123.", "456!", "789?"], ratio=30)

    assert sum(s.selected for s in ranked) == 1
    assert all(s.score == 0 for s in ranked)
