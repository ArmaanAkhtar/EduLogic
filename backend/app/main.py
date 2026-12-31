from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

from app import config
from app.logic_engine.parser import ExpressionError
from app.routes import dataset, lab, logic, students
from app.services.data_loader import DatasetError, store
from app.services.student_service import InvalidStudentId, StudentNotFound

app = FastAPI(title="EduLogic API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

ERROR_CODES = {
    StudentNotFound: 404,
    InvalidStudentId: 422,
    ExpressionError: 422,
    DatasetError: 503,
}


def register_error(kind, status_code):
    def handler(request: Request, error: Exception):
        code = 400 if kind is DatasetError and request.url.path.endswith("/import") else status_code
        return JSONResponse({"detail": str(error)}, status_code=code)

    app.add_exception_handler(kind, handler)


for kind, status_code in ERROR_CODES.items():
    register_error(kind, status_code)

for module in (students, dataset, logic, lab):
    app.include_router(module.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "dataset": store.mode}


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str):
    if path.startswith("api/") or not config.FRONTEND_DIST.is_dir():
        raise HTTPException(404, "Not found")
    root = config.FRONTEND_DIST.resolve()
    target = (root / path).resolve()
    if path and target.is_file() and target.is_relative_to(root):
        return FileResponse(target)
    return FileResponse(root / "index.html")
