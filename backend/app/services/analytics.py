import numpy as np

from app.utils.schema import COLUMNS, LABELS

CORRELATION_COLUMNS = [
    "GPA",
    "StudyTimeWeekly",
    "Absences",
    "Tutoring",
    "ParentalSupport",
    "ParentalEducation",
    "Age",
    "Extracurricular",
    "Sports",
    "Music",
    "Volunteering",
]

BINS = {
    "GPA": np.round(np.arange(0, 4.01, 0.5), 2),
    "StudyTimeWeekly": np.arange(0, 20.1, 2),
    "Absences": np.arange(0, 30.1, 3),
}


def histogram(series, column):
    edges = BINS[column].astype(float).copy()
    top = float(series.max())
    if top > edges[-1]:
        edges[-1] = top
    counts, _ = np.histogram(series, bins=edges)
    last = len(counts) - 1
    buckets = []
    for index, count in enumerate(counts):
        low, high = float(edges[index]), float(edges[index + 1])
        if column == "Absences":
            end = high if index == last else high - 1
            label = f"{low:.0f}–{end:.0f}"
        elif column == "GPA":
            label = f"{low:.1f}–{high:.1f}"
        else:
            label = f"{low:.0f}–{high:.0f}"
        buckets.append(
            {"label": label, "from": low, "to": high, "last": index == last, "count": int(count)}
        )
    return buckets


def grade_distribution(frame):
    counts = frame.GradeClass.value_counts()
    return [
        {
            "code": code,
            "label": letter,
            "count": int(counts.get(code, 0)),
            "percent": round(float(counts.get(code, 0)) / len(frame) * 100, 1),
        }
        for code, letter in LABELS["GradeClass"].items()
    ]


def distributions(frame):
    return {
        "gpa": histogram(frame.GPA, "GPA"),
        "study": histogram(frame.StudyTimeWeekly, "StudyTimeWeekly"),
        "absences": histogram(frame.Absences, "Absences"),
        "grades": grade_distribution(frame),
    }


def correlations(frame):
    matrix = frame[CORRELATION_COLUMNS].corr()
    values = [
        [None if np.isnan(cell) else round(float(cell), 2) for cell in row]
        for row in matrix.to_numpy()
    ]
    return {"columns": CORRELATION_COLUMNS, "values": values}


def summary(frame):
    rows = []
    for column in ("GPA", "StudyTimeWeekly", "Absences"):
        series = frame[column]
        rows.append(
            {
                "column": column,
                "mean": round(float(series.mean()), 2),
                "median": round(float(series.median()), 2),
                "std": round(float(series.std()), 2) if len(series) > 1 else 0,
                "min": round(float(series.min()), 2),
                "max": round(float(series.max()), 2),
            }
        )
    return rows


def overview(frame, report):
    return {
        "records": int(len(frame)),
        "attributes": len(COLUMNS),
        "missing_values": report["missing_total"],
        "report": report,
        "summary": summary(frame),
        "distributions": distributions(frame),
        "correlations": correlations(frame),
    }
