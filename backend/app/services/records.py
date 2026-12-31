from app.utils.schema import COLUMNS

SORTABLE = set(COLUMNS)
LEADING_COLUMNS = ["StudentID", "GPA", "GradeClass", "StudyTimeWeekly", "Absences", "Tutoring", "ParentalSupport"]
DISPLAY_COLUMNS = LEADING_COLUMNS + [name for name in COLUMNS if name not in LEADING_COLUMNS]


def filter_records(frame, filters):
    result = frame
    if filters.search:
        result = result[result.StudentID.astype(str).str.contains(filters.search.strip(), regex=False)]
    if filters.grades:
        result = result[result.GradeClass.isin(filters.grades)]
    if filters.tutoring is not None:
        result = result[result.Tutoring == int(filters.tutoring)]
    result = result[
        result.GPA.between(filters.gpa_min, filters.gpa_max)
        & result.Absences.between(filters.absences_min, filters.absences_max)
        & result.StudyTimeWeekly.between(filters.study_min, filters.study_max)
    ]
    column = filters.sort if filters.sort in SORTABLE else "StudentID"
    return result.sort_values([column, "StudentID"], ascending=[not filters.descending, True])


def page(frame, number, size):
    total = len(frame)
    pages = max(1, -(-total // size))
    current = min(number, pages)
    rows = frame.iloc[(current - 1) * size : current * size]
    return {
        "total": total,
        "page": current,
        "pages": pages,
        "size": size,
        "columns": DISPLAY_COLUMNS,
        "rows": rows.to_dict(orient="records"),
    }
