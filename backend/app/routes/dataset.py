from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Response, UploadFile
from pydantic import BaseModel, Field

from app import config
from app.services import analytics
from app.services.data_loader import store
from app.services.records import filter_records, page

router = APIRouter(prefix="/api/dataset", tags=["dataset"])


class RecordFilters(BaseModel):
    search: str = Field("", max_length=7)
    grades: list[int] = []
    tutoring: bool | None = None
    gpa_min: float = 0
    gpa_max: float = 4
    absences_min: int = 0
    absences_max: int = 366
    study_min: float = 0
    study_max: float = 168
    sort: str = "StudentID"
    descending: bool = False


class PagedFilters(RecordFilters):
    number: int = Field(1, ge=1)
    size: int = Field(10, ge=1, le=100)


@router.get("/status")
def status():
    return store.status()


@router.get("/overview")
def overview():
    return analytics.overview(store.require(), store.report)


@router.get("/records")
def records(filters: Annotated[PagedFilters, Query()]):
    return page(filter_records(store.require(), filters), filters.number, filters.size)


@router.get("/export")
def export(filters: Annotated[RecordFilters, Query()]):
    content = filter_records(store.require(), filters).to_csv(index=False)
    return Response(
        content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="edulogic_filtered_records.csv"'},
    )


@router.post("/import")
def import_dataset(file: UploadFile):
    if store.mode == "verified":
        raise HTTPException(409, "The verified Kaggle dataset is already loaded.")
    content = file.file.read(config.MAX_IMPORT_BYTES + 1)
    if len(content) > config.MAX_IMPORT_BYTES:
        raise HTTPException(413, "The file is larger than 2 MB. The Kaggle CSV is about 167 kB.")
    if content[:2] == b"PK":
        raise HTTPException(400, "This is a ZIP file. Extract it and choose the CSV inside.")
    store.import_verified(content)
    return store.status()
