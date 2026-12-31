
import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_ROOT = Path(__file__).resolve().parents[2]

def find_data_dir():
    candidates = [
        Path(os.getenv("EDULOGIC_DATA_DIR", "/nonexistent")),
        BACKEND_ROOT / "data",
        PROJECT_ROOT / "data",
        Path.cwd() / "data",
        Path.cwd() / "backend" / "data",
    ]

    for candidate in candidates:
        if (
            (candidate / "StudentsPerformance.csv").exists()
            and (candidate / "preview" / "kaggle_preview_50.csv").exists()
        ):
            return candidate

    return BACKEND_ROOT / "data"


DATA_DIR = find_data_dir()
FRONTEND_DIST = PROJECT_ROOT / "frontend" / "dist"

DATASET_FILENAMES = [
    "StudentsPerformance.csv",
    "Student_performance_data _.csv",
    "Student_performance_data.csv",
]

PREVIEW_FILE = DATA_DIR / "preview" / "kaggle_preview_50.csv"
REFERENCE_FILE = DATA_DIR / "kaggle_reference.json"

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

MAX_IMPORT_BYTES = 2_000_000

