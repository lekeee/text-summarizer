from app.config import settings
from app.schemas.methods import SummaryMethod
from app.services.summarizers.base import AbstractiveSummarizer, Summarizer
from app.services.summarizers.llm import LlmSummarizer
from app.services.summarizers.submodular import SubmodularSummarizer
from app.services.summarizers.textrank import TextRankSummarizer

METHODS = [
    SummaryMethod(
        id="textrank",
        name="TextRank",
        description="Graf rečenica i PageRank biraju rečenice koje najbolje predstavljaju tekst.",
        kind="ekstraktivni",
    ),
    SummaryMethod(
        id="submodular",
        name="Submodularna optimizacija",
        description="Bira skup rečenica koji pokriva sve teme teksta, bez ponavljanja istih informacija.",
        kind="ekstraktivni",
    ),
    SummaryMethod(
        id="llm",
        name="LLM (Gemini)",
        description="Jezički model čita ceo tekst i piše sažetak sopstvenim rečima.",
        kind="apstraktivni",
    ),
]

SUMMARIZERS: dict[str, Summarizer | AbstractiveSummarizer] = {
    "textrank": TextRankSummarizer(),
    "submodular": SubmodularSummarizer(),
}

if settings.llm_api_key:
    SUMMARIZERS["llm"] = LlmSummarizer(
        api_key=settings.llm_api_key,
        base_url=settings.llm_base_url,
        model=settings.llm_model,
        timeout_seconds=settings.llm_timeout_seconds,
    )


def list_methods() -> list[SummaryMethod]:
    return [method.model_copy(update={"available": method.id in SUMMARIZERS}) for method in METHODS]


def get_summarizer(method_id: str) -> Summarizer | AbstractiveSummarizer | None:
    return SUMMARIZERS.get(method_id)
