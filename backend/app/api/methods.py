from fastapi import APIRouter

from app.schemas.methods import SummaryMethod
from app.services.summarizers.registry import list_methods

router = APIRouter(tags=["metode"])


@router.get("/methods", response_model=list[SummaryMethod])
def get_methods() -> list[SummaryMethod]:
    return list_methods()
