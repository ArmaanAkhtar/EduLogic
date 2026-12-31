from typing import Annotated, Literal

from fastapi import APIRouter, Query
from pydantic import BaseModel

from app.logic_engine.engine import AcademicValues, Thresholds, compare_scenarios, evaluate
from app.logic_engine.parser import truth_table
from app.services.data_loader import store
from app.services.set_service import implication_counts

router = APIRouter(prefix="/api/logic", tags=["logic"])

Symbol = Literal["P", "Q", "R", "S"]


class EvaluateRequest(BaseModel):
    values: AcademicValues
    thresholds: Thresholds = Thresholds()


class CompareRequest(BaseModel):
    current: AcademicValues
    modified: AcademicValues
    thresholds: Thresholds = Thresholds()


@router.post("/evaluate")
def evaluate_values(request: EvaluateRequest):
    return evaluate(request.values, request.thresholds)


@router.post("/compare")
def compare_values(request: CompareRequest):
    return compare_scenarios(request.current, request.modified, request.thresholds)


@router.get("/truth-table")
def build_truth_table(expression: str):
    return truth_table(expression)


@router.get("/implication")
def implication(p: Symbol, q: Symbol, thresholds: Annotated[Thresholds, Query()]):
    return implication_counts(store.require(), thresholds, p, q)
