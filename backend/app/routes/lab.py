from typing import Annotated, Literal

from fastapi import APIRouter, Query

from app.logic_engine.engine import Thresholds
from app.services import mapping_service
from app.services.data_loader import store
from app.services.set_service import analyse

router = APIRouter(prefix="/api/lab", tags=["lab"])


@router.get("/sets")
def sets(thresholds: Annotated[Thresholds, Query()]):
    return analyse(store.require(), thresholds)


@router.get("/mapping/{name}")
def mapping(name: Literal["gpa", "grade", "letter"], decimals: Annotated[int | None, Query(ge=0, le=4)] = None):
    if name == "letter":
        return mapping_service.letter_mapping()
    if name == "grade":
        return mapping_service.grade_mapping(store.require())
    return mapping_service.gpa_mapping(store.require(), decimals)


@router.get("/activity-graph")
def activity_graph(limit: Annotated[int, Query(ge=2, le=8)] = 5):
    return mapping_service.activity_graph(store.require(), limit)
