import io
import json
import threading

import numpy as np
import pandas as pd

from app import config
from app.utils.schema import COLUMNS


class DatasetError(Exception):
    pass


def read_csv(source):
    try:
        frame = pd.read_csv(source, dtype=str, keep_default_na=True, encoding="utf-8-sig")
    except pd.errors.EmptyDataError as error:
        raise DatasetError("The CSV file is empty.") from error
    except (pd.errors.ParserError, UnicodeDecodeError) as error:
        raise DatasetError("The file could not be read as a UTF-8 CSV.") from error
    frame.columns = [str(name).strip() for name in frame.columns]
    return frame


def clean(raw):
    missing_columns = [name for name in COLUMNS if name not in raw.columns]
    if missing_columns:
        raise DatasetError("Missing required columns: " + ", ".join(missing_columns))
    if raw.empty:
        raise DatasetError("The CSV has a header but no student records.")

    frame = raw[list(COLUMNS)].copy()
    missing = {}
    wrong_type = {}
    out_of_range = {}

    for name, rule in COLUMNS.items():
        text = frame[name].str.strip()
        blank = text.isna() | (text == "")
        numeric = pd.to_numeric(text, errors="coerce").replace([np.inf, -np.inf], np.nan)
        not_numeric = numeric.isna() & ~blank
        if rule["integer"]:
            not_numeric |= numeric.notna() & (numeric % 1 != 0)
        invalid = numeric.notna() & ~not_numeric & ~numeric.between(rule["min"], rule["max"])
        missing[name] = int(blank.sum())
        wrong_type[name] = int(not_numeric.sum())
        out_of_range[name] = int(invalid.sum())
        frame[name] = numeric.mask(not_numeric | invalid)

    complete = frame.dropna()
    unique = complete.drop_duplicates(subset="StudentID", keep="first")
    if unique.empty:
        raise DatasetError("No valid student records remain after validation.")

    for name, rule in COLUMNS.items():
        unique = unique.astype({name: "int64" if rule["integer"] else "float64"})
    unique = unique.sort_values("StudentID").reset_index(drop=True)

    report = {
        "rows_read": int(len(raw)),
        "rows_used": int(len(unique)),
        "rows_excluded": int(len(raw) - len(unique)),
        "duplicate_ids": int(len(complete) - len(unique)),
        "missing_values": missing,
        "missing_total": sum(missing.values()),
        "wrong_type_total": sum(wrong_type.values()),
        "out_of_range_total": sum(out_of_range.values()),
    }
    return unique, report


def compare_with_kaggle(frame, preview):
    reference = json.loads(config.REFERENCE_FILE.read_text(encoding="utf-8"))
    checks = [
        {
            "name": "Record count",
            "expected": reference["records"],
            "found": int(len(frame)),
            "passed": len(frame) == reference["records"],
        },
        {
            "name": "StudentID range",
            "expected": f"{reference['student_id_min']}–{reference['student_id_max']}",
            "found": f"{frame.StudentID.min()}–{frame.StudentID.max()}",
            "passed": bool(
                frame.StudentID.min() == reference["student_id_min"]
                and frame.StudentID.max() == reference["student_id_max"]
            ),
        },
    ]
    for column, expected in reference["value_counts"].items():
        found = {str(key): int(value) for key, value in frame[column].value_counts().items()}
        checks.append(
            {
                "name": f"{column} counts",
                "expected": expected,
                "found": dict(sorted(found.items())),
                "passed": found == expected,
            }
        )
    joined = preview.merge(frame, on="StudentID", suffixes=("_kaggle", ""))
    matches = 0
    for column in COLUMNS:
        if column != "StudentID":
            matches += int(np.isclose(joined[column], joined[f"{column}_kaggle"]).sum())
    cells = len(preview) * (len(COLUMNS) - 1)
    checks.append(
        {
            "name": "First 50 records match Kaggle's preview",
            "expected": f"{cells} cells",
            "found": f"{matches} cells",
            "passed": matches == cells,
        }
    )
    return checks


class DataStore:
    def __init__(self):
        self.lock = threading.Lock()
        self.reload()

    def reload(self):
        self.frame = None
        self.report = None
        self.checks = []
        self.filename = None
        self.message = None
        self.mode = "unavailable"

        preview = None
        try:
            preview, preview_report = clean(read_csv(config.PREVIEW_FILE))
        except (DatasetError, OSError) as error:
            self.message = f"The bundled preview could not be loaded: {error}"

        path = next(
            (config.DATA_DIR / name for name in config.DATASET_FILENAMES if (config.DATA_DIR / name).exists()),
            None,
        )
        if path is not None:
            try:
                self.frame, self.report = clean(read_csv(path))
                self.filename = path.name
                self.checks = compare_with_kaggle(self.frame, preview) if preview is not None else []
                verified = bool(self.checks) and all(check["passed"] for check in self.checks)
                self.mode = "verified" if verified else "unverified"
                self.message = None
                return
            except (DatasetError, OSError) as error:
                self.message = f"{path.name} could not be loaded: {error}"

        if preview is not None:
            self.frame, self.report = preview, preview_report
            self.filename = config.PREVIEW_FILE.name
            self.mode = "preview"

    def require(self):
        if self.frame is None:
            raise DatasetError(self.message or "No dataset is available.")
        return self.frame

    def import_verified(self, content):
        frame, _ = clean(read_csv(io.BytesIO(content)))
        preview, _ = clean(read_csv(config.PREVIEW_FILE))
        checks = compare_with_kaggle(frame, preview)
        failed = [check["name"] for check in checks if not check["passed"]]
        if failed:
            raise DatasetError(
                "This file does not match the Kaggle dataset. Failed checks: " + ", ".join(failed)
            )
        with self.lock:
            target = config.DATA_DIR / config.DATASET_FILENAMES[0]
            temporary = target.with_suffix(".tmp")
            temporary.write_bytes(content)
            temporary.replace(target)
            self.reload()

    def status(self):
        reference = json.loads(config.REFERENCE_FILE.read_text(encoding="utf-8"))
        return {
            "mode": self.mode,
            "filename": self.filename,
            "message": self.message,
            "records": 0 if self.frame is None else int(len(self.frame)),
            "expected_records": reference["records"],
            "attributes": len(COLUMNS),
            "source": reference["source"],
            "report": self.report,
            "checks": self.checks,
        }


store = DataStore()
