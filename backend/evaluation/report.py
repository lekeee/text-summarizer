from statistics import mean

from scipy.stats import friedmanchisquare, wilcoxon

METHODS = [
    {"id": "lead", "name": "Lead-k", "kind": "baseline", "description": "Prvih k rečenica teksta."},
    {"id": "random", "name": "Random", "kind": "baseline", "description": "k nasumičnih rečenica, prosek 10 ponavljanja."},
    {"id": "textrank", "name": "TextRank", "kind": "ekstraktivni", "description": "Graf rečenica i PageRank."},
    {
        "id": "submodular",
        "name": "Submodularna optimizacija",
        "kind": "ekstraktivni",
        "description": "Pokrivenost i raznovrsnost (Lin i Bilmes).",
    },
    {"id": "llm", "name": "LLM (Gemini)", "kind": "apstraktivni", "description": "Jezički model piše sažetak."},
]

METRICS = [
    {
        "id": "rouge1",
        "name": "ROUGE-1",
        "higher_is_better": True,
        "description": "Preklapanje reči sa referencom (F1, nad korenima reči).",
    },
    {
        "id": "rouge2",
        "name": "ROUGE-2",
        "higher_is_better": True,
        "description": "Preklapanje parova uzastopnih reči sa referencom (F1).",
    },
    {
        "id": "rougeL",
        "name": "ROUGE-L",
        "higher_is_better": True,
        "description": "Najduži zajednički niz reči sa referencom (F1).",
    },
    {
        "id": "redundancy",
        "name": "Redundansa",
        "higher_is_better": False,
        "description": "Prosečna sličnost parova rečenica u sažetku.",
    },
    {
        "id": "coverage",
        "name": "Pokrivenost",
        "higher_is_better": True,
        "description": "Udeo pasusa originala koji su zastupljeni u sažetku.",
    },
    {
        "id": "novel_bigrams",
        "name": "Novi bigrami",
        "higher_is_better": None,
        "description": "Udeo parova reči kojih nema u originalu.",
    },
    {
        "id": "length_ratio",
        "name": "Dužina",
        "higher_is_better": None,
        "description": "Broj reči sažetka u odnosu na original.",
    },
    {
        "id": "elapsed_ms",
        "name": "Vreme obrade",
        "higher_is_better": False,
        "description": "Vreme sažimanja jednog teksta u milisekundama.",
    },
]

TESTED_METRICS = ("rouge1", "rouge2", "rougeL", "redundancy", "coverage")
RATIO_METRICS = ("redundancy", "coverage", "novel_bigrams", "length_ratio", "elapsed_ms")
PAIRS = [
    ("submodular", "textrank"),
    ("llm", "textrank"),
    ("llm", "submodular"),
    ("textrank", "lead"),
    ("submodular", "lead"),
    ("llm", "lead"),
]

HIGHER_IS_BETTER = {metric["id"]: metric["higher_is_better"] for metric in METRICS}


def build_report(rows: list[dict], documents: list[dict], reference_ratio: int, ratios: tuple[int, ...]) -> dict:
    method_ids = [method["id"] for method in METHODS]
    document_ids = [document["id"] for document in documents]
    scored = [row for row in rows if row["ratio"] == reference_ratio]

    def values(method: str, metric: str, source: list[dict]) -> list[float]:
        by_document = {row["document"]: row[metric] for row in source if row["method"] == method}
        return [by_document[document] for document in document_ids]

    return {
        "reference_ratio": reference_ratio,
        "ratios": list(ratios),
        "methods": METHODS,
        "metrics": METRICS,
        "averages": {
            method: {metric["id"]: round(mean(values(method, metric["id"], scored)), 4) for metric in METRICS}
            for method in method_ids
        },
        "by_ratio": {
            method: {
                str(ratio): {
                    metric: round(mean(values(method, metric, [row for row in rows if row["ratio"] == ratio])), 4)
                    for metric in RATIO_METRICS
                }
                for ratio in ratios
            }
            for method in method_ids
        },
        "friedman": {
            metric: friedman([values(method, metric, scored) for method in method_ids]) for metric in TESTED_METRICS
        },
        "pairs": [
            pair
            for metric in TESTED_METRICS
            for pair in compare_pairs(metric, {method: values(method, metric, scored) for method in method_ids})
        ],
        "documents": [
            {
                **document,
                "scores": {
                    method: {
                        metric["id"]: row[metric["id"]]
                        for row in scored
                        if row["method"] == method and row["document"] == document["id"]
                        for metric in METRICS
                    }
                    for method in method_ids
                },
            }
            for document in documents
        ],
    }


def friedman(groups: list[list[float]]) -> dict:
    try:
        statistic, p_value = friedmanchisquare(*groups)
    except ValueError:
        return {"statistic": 0.0, "p": 1.0}
    return {"statistic": round(float(statistic), 4), "p": round(float(p_value), 6)}


def compare_pairs(metric: str, values: dict[str, list[float]]) -> list[dict]:
    raw = [paired_test(values[first], values[second]) for first, second in PAIRS]
    adjusted = holm(raw)
    return [
        {
            "metric": metric,
            "first": first,
            "second": second,
            "p": round(p_value, 6),
            "p_adjusted": round(p_adjusted, 6),
            **count_wins(values[first], values[second], HIGHER_IS_BETTER[metric]),
        }
        for (first, second), p_value, p_adjusted in zip(PAIRS, raw, adjusted)
    ]


def paired_test(first: list[float], second: list[float]) -> float:
    try:
        return float(wilcoxon(first, second).pvalue)
    except ValueError:
        return 1.0


def holm(p_values: list[float]) -> list[float]:
    count = len(p_values)
    adjusted = [0.0] * count
    running = 0.0
    for rank, index in enumerate(sorted(range(count), key=p_values.__getitem__)):
        running = max(running, min(1.0, (count - rank) * p_values[index]))
        adjusted[index] = running
    return adjusted


def count_wins(first: list[float], second: list[float], higher_is_better: bool) -> dict:
    sign = 1 if higher_is_better else -1
    differences = [sign * (a - b) for a, b in zip(first, second)]
    return {
        "wins": sum(difference > 0 for difference in differences),
        "losses": sum(difference < 0 for difference in differences),
        "ties": sum(difference == 0 for difference in differences),
    }
