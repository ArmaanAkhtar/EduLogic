import io

import pytest

from app import config
from app.services.data_loader import DatasetError, DataStore, clean, read_csv
from app.utils.schema import COLUMNS

PREVIEW = config.PREVIEW_FILE.read_text(encoding="utf-8")
HEADER, *ROWS = PREVIEW.strip().splitlines()


def load(*lines):
    return clean(read_csv(io.StringIO("\n".join(lines))))


def edit(row, column, value):
    cells = row.split(",")
    cells[list(COLUMNS).index(column)] = value
    return ",".join(cells)


def test_preview_loads_completely():
    frame, report = load(HEADER, *ROWS)
    assert len(frame) == 50
    assert report["rows_excluded"] == 0
    assert frame.StudentID.is_unique


def test_bad_rows_are_excluded_and_counted():
    frame, report = load(
        HEADER,
        ROWS[0],
        ROWS[0],
        edit(ROWS[1], "GPA", ""),
        edit(ROWS[2], "Absences", "many"),
        edit(ROWS[3], "GPA", "9.7"),
        edit(ROWS[4], "Absences", "3.5"),
        edit(ROWS[5], "StudyTimeWeekly", "-4"),
        ROWS[6],
    )
    assert list(frame.StudentID) == [1001, 1007]
    assert report["duplicate_ids"] == 1
    assert report["missing_values"]["GPA"] == 1
    assert report["wrong_type_total"] == 2
    assert report["out_of_range_total"] == 2
    assert report["rows_excluded"] == 6


@pytest.mark.parametrize("text", ["", HEADER, "StudentID,GPA\n1,2"])
def test_unusable_files_raise_clear_errors(text):
    with pytest.raises(DatasetError):
        clean(read_csv(io.StringIO(text)))


@pytest.fixture
def data_dir(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DATA_DIR", tmp_path)
    return tmp_path


def test_preview_mode_without_the_full_csv(data_dir):
    assert DataStore().mode == "preview"


def test_partial_csv_is_marked_unverified(data_dir):
    (data_dir / "StudentsPerformance.csv").write_text(PREVIEW, encoding="utf-8")
    store = DataStore()
    assert store.mode == "unverified"
    assert not store.checks[0]["passed"]


def test_broken_csv_falls_back_with_a_message(data_dir):
    (data_dir / "StudentsPerformance.csv").write_text("a,b\n1,2", encoding="utf-8")
    store = DataStore()
    assert store.mode == "preview"
    assert "Missing required columns" in store.message


def test_import_rejects_files_that_are_not_the_kaggle_dataset(data_dir):
    store = DataStore()
    with pytest.raises(DatasetError, match="Record count"):
        store.import_verified(PREVIEW.encode())
    assert not (data_dir / "StudentsPerformance.csv").exists()
