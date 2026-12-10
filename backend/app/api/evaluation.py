import json
from pathlib import Path

from fastapi import APIRouter, HTTPException

RESULTS_FILE = Path(__file__).resolve().parents[2] / "evaluation" / "results" / "evaluation.json"

router = APIRouter(tags=["evaluacija"])


@router.get("/evaluation")
def get_evaluation() -> dict:
    if not RESULTS_FILE.exists():
        raise HTTPException(status_code=404, detail="Evaluacija još nije pokrenuta.")
    return json.loads(RESULTS_FILE.read_text(encoding="utf-8"))
