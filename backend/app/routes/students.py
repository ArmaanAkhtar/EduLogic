from fastapi import APIRouter

from app.services.data_loader import store
from app.services.student_service import example_students, student_report

router = APIRouter(prefix="/api/students", tags=["students"])


@router.get("/examples")
def examples():
    return example_students(store.require())


@router.get("/{student_id}")
def get_student(student_id: str):
    return student_report(store.require(), student_id)
