import pytest

from app.services.metrics import lcs_length, novel_bigrams, rouge_l, rouge_n, split_sections, summary_quality

ORIGINAL = """Dunav je druga reka po dužini u Evropi. Izvire u Nemačkoj.

Delta Dunava je zaštićena. Nalazi se u Rumuniji i Ukrajini.

Šah je igra za dva igrača. Igra se na tabli od 64 polja."""


def test_rouge_of_identical_texts_is_one():
    text = "Dunav je druga reka po dužini u Evropi."

    assert rouge_n(text, text, 1) == 1
    assert rouge_n(text, text, 2) == 1
    assert rouge_l(text, text) == 1


def test_rouge_counts_overlap_as_f1():
    candidate = "Dunav je duga reka."
    reference = "Dunav je reka u Evropi."

    assert rouge_n(candidate, reference, 1, stemmed=False) == pytest.approx(2 * 0.75 * 0.6 / 1.35)
    assert rouge_n(candidate, reference, 2, stemmed=False) == pytest.approx(2 * (1 / 3) * 0.25 / (1 / 3 + 0.25))
    assert rouge_n("Mačka spava.", reference, 1) == 0


def test_stemming_matches_different_word_forms():
    candidate = "Reka teče kroz grad."
    reference = "Kroz grada protiče reke."

    assert rouge_n(candidate, reference, 1) > rouge_n(candidate, reference, 1, stemmed=False)


def test_lcs_length():
    assert lcs_length(list("abcde"), list("ace")) == 3
    assert lcs_length([], list("abc")) == 0


def test_sections_are_paragraphs_or_groups_of_sentences():
    assert [len(section) for section in split_sections(ORIGINAL)] == [2, 2, 2]
    assert [len(section) for section in split_sections("A je. " * 12)] == [5, 5, 2]


def test_novel_bigrams():
    assert novel_bigrams(ORIGINAL, "Dunav je druga reka.") == 0
    assert novel_bigrams(ORIGINAL, "Dunav teče kroz Beograd.") == 1


def test_quality_rewards_summary_without_repetition_from_all_sections():
    repeated = summary_quality(ORIGINAL, "Dunav je druga reka po dužini u Evropi. Dunav je reka po dužini druga.")
    varied = summary_quality(
        ORIGINAL, "Dunav je druga reka po dužini u Evropi. Delta Dunava je zaštićena. Šah je igra za dva igrača."
    )

    assert repeated.redundancy > varied.redundancy
    assert repeated.coverage == pytest.approx(1 / 3, abs=1e-3)
    assert varied.coverage == 1
    assert varied.novel_bigrams == 0


def test_quality_of_empty_summary_is_zero():
    quality = summary_quality(ORIGINAL, "")

    assert (quality.redundancy, quality.coverage, quality.novel_bigrams) == (0, 0, 0)
