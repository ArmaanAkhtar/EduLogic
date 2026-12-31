import io

import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.data_loader import store

client = TestClient(app)
frame = store.frame


def get(path, **params):
    return client.get(path, params=params)


def test_health_and_status():
    assert get("/api/health").json()["status"] == "ok"
    assert get("/api/dataset/status").json()["records"] == len(frame)


def test_every_student_can_be_looked_up():
    for row in frame.itertuples():
        response = get(f"/api/students/{row.StudentID}")
        assert response.status_code == 200
        body = response.json()
        assert body["profile"]["absences"] == row.Absences
        assert body["profile"]["gpa"] == round(row.GPA, 4)
        assert body["evaluation"]["conclusion"]["met"] == (row.GPA >= 2.5 and row.Absences <= 10)
        assert all(0 <= item["student"] <= 100 for item in body["dna"])


@pytest.mark.parametrize("value,code", [("999999", 404), ("abc", 422), ("-1", 422), ("10.5", 422), ("²", 422)])
def test_missing_and_invalid_ids(value, code):
    response = get(f"/api/students/{value}")
    assert response.status_code == code
    assert response.json()["detail"]


def test_distributions_count_every_record():
    charts = get("/api/dataset/overview").json()["distributions"]
    for name in ("gpa", "study", "absences", "grades"):
        assert sum(bucket["count"] for bucket in charts[name]) == len(frame)


@pytest.mark.parametrize("gpa,absences,study", [(2.5, 10, 10), (0, 30, 0), (4, 0, 20), (1.7, 21, 4.5)])
def test_sets_match_python_sets(gpa, absences, study):
    body = get("/api/lab/sets", gpa=gpa, absences=absences, study=study).json()
    ids = set(frame.StudentID)
    a = set(frame[frame.GPA >= gpa].StudentID)
    b = set(frame[frame.Absences <= absences].StudentID)
    c = set(frame[frame.StudyTimeWeekly >= study].StudentID)
    expected = {
        "union": a | b,
        "intersection": a & b,
        "difference": a - b,
        "reverse": b - a,
        "complement": ids - a,
        "union3": a | b | c,
        "intersection3": a & b & c,
        "outside": ids - (a | b | c),
        "A": a,
        "B": b,
        "C": c,
    }
    for operation in body["operations"]:
        members = expected[operation["key"]]
        assert operation["count"] == len(members)
        assert set(operation["sample"]) <= members
        assert sum(body["regions"][name or "none"] for name in operation["regions"]) == len(members)
    subsets = {item["statement"]: item["holds"] for item in body["subsets"]}
    assert subsets["A ⊆ B"] == a.issubset(b)
    assert subsets["B ⊆ A"] == b.issubset(a)
    assert subsets["A ⊆ C"] == a.issubset(c)
    assert subsets["A ∩ B ⊆ A"]


def test_implication_counts():
    body = get("/api/logic/implication", p="P", q="Q").json()
    assert body["p_only"] == int(((frame.GPA >= 2.5) & (frame.Absences > 10)).sum())
    assert body["both"] + body["p_only"] + body["q_only"] + body["neither"] == len(frame)


def test_mappings():
    assert get("/api/lab/mapping/gpa", decimals=0).json()["injective"] is False
    assert get("/api/lab/mapping/grade").json()["range_size"] == frame.GradeClass.nunique()
    letter = get("/api/lab/mapping/letter").json()
    assert letter["injective"] and letter["onto"]


def test_filters_and_export_agree():
    params = {"grades": [0, 1], "absences_max": 10, "sort": "GPA", "descending": True}
    page = get("/api/dataset/records", size=50, **params).json()
    exported = pd.read_csv(io.StringIO(get("/api/dataset/export", **params).text))
    expected = frame[frame.GradeClass.isin([0, 1]) & (frame.Absences <= 10)]
    assert page["total"] == len(exported) == len(expected)
    assert list(exported.GPA) == sorted(exported.GPA, reverse=True)
    assert [row["StudentID"] for row in page["rows"]] == list(exported.StudentID)[:50]


def test_filter_with_no_results():
    body = get("/api/dataset/records", search="zzz").json()
    assert body["total"] == 0 and body["rows"] == []


def test_invalid_expression_and_values_are_rejected():
    assert get("/api/logic/truth-table", expression="P ∧").status_code == 422
    values = {"gpa": 7, "study": 1, "absences": 1, "tutoring": True}
    assert client.post("/api/logic/evaluate", json={"values": values}).status_code == 422


def test_activity_graph_uses_recorded_flags():
    body = get("/api/lab/activity-graph").json()
    for student, activity in body["edges"]:
        assert frame.loc[frame.StudentID == int(student), activity].item() == 1


def test_unknown_api_path_is_404():
    assert get("/api/nothing").status_code == 404
