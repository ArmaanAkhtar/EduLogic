from app.logic_engine.engine import AcademicValues, evaluate, number
from app.utils.schema import ACTIVITIES, GRADE_BANDS, LABELS, grade_class_for_gpa


class StudentNotFound(Exception):
    pass


class InvalidStudentId(Exception):
    pass


def parse_student_id(text):
    cleaned = str(text).strip()
    if not (cleaned.isascii() and cleaned.isdigit()) or len(cleaned) > 7:
        raise InvalidStudentId("A student ID is a whole number, for example 1001.")
    return int(cleaned)


def find_student(frame, text):
    student_id = parse_student_id(text)
    match = frame[frame.StudentID == student_id]
    if match.empty:
        raise StudentNotFound(
            f"No record has StudentID {student_id}. Loaded IDs run from "
            f"{frame.StudentID.min()} to {frame.StudentID.max()}."
        )
    return match.iloc[0]


def to_values(row):
    return AcademicValues(
        gpa=float(row.GPA),
        study=float(row.StudyTimeWeekly),
        absences=int(row.Absences),
        tutoring=bool(row.Tutoring == 1),
    )


def profile(row):
    code = int(row.GradeClass)
    expected = grade_class_for_gpa(float(row.GPA))
    return {
        "student_id": int(row.StudentID),
        "gpa": round(float(row.GPA), 4),
        "grade_class": code,
        "grade_letter": LABELS["GradeClass"][code],
        "grade_band": GRADE_BANDS[code],
        "grade_note": None
        if code == expected
        else (
            f"The dataset records grade class {LABELS['GradeClass'][code]}, but a GPA of "
            f"{float(row.GPA):.2f} falls in the documented band for "
            f"{LABELS['GradeClass'][expected]}. EduLogic shows the recorded value unchanged."
        ),
        "study_time": round(float(row.StudyTimeWeekly), 4),
        "absences": int(row.Absences),
        "tutoring": bool(row.Tutoring == 1),
        "parental_support": int(row.ParentalSupport),
        "parental_support_label": LABELS["ParentalSupport"][int(row.ParentalSupport)],
        "activities": {name: bool(row[name] == 1) for name in ACTIVITIES},
        "age": int(row.Age),
    }


def dna_scores(source):
    support = source["Tutoring"] + source["ParentalSupport"]
    activities = sum(source[name] for name in ACTIVITIES)
    return {
        "GPA performance": source["GPA"] / 4 * 100,
        "Study commitment": source["StudyTimeWeekly"] / 20 * 100,
        "Low absences": (1 - source["Absences"] / 30) * 100,
        "Academic support": support / 5 * 100,
        "Activities": activities / 4 * 100,
    }


DNA_FORMULAS = {
    "GPA performance": "GPA ÷ 4",
    "Study commitment": "Weekly study hours ÷ 20",
    "Low absences": "1 − (absences ÷ 30)",
    "Academic support": "(Tutoring + ParentalSupport) ÷ 5",
    "Activities": "Activities joined ÷ 4",
}


def academic_dna(row, frame):
    student = dna_scores(row)
    average = dna_scores(frame.mean(numeric_only=True))
    return [
        {
            "axis": axis,
            "student": round(min(max(float(score), 0), 100), 1),
            "average": round(min(max(float(average[axis]), 0), 100), 1),
            "formula": DNA_FORMULAS[axis],
        }
        for axis, score in student.items()
    ]


def comparison(row, frame, column, label, unit, maximum):
    value = float(row[column])
    series = frame[column]
    return {
        "column": column,
        "label": label,
        "unit": unit,
        "value": round(value, 2),
        "average": round(float(series.mean()), 2),
        "median": round(float(series.median()), 2),
        "minimum": 0,
        "maximum": maximum,
        "percent_below": round(float((series < value).mean() * 100), 1),
    }


def direction(value, average):
    if abs(value - average) < 0.005:
        return "equal to"
    return "above" if value > average else "below"


def insights(row, frame, comparisons):
    gpa, study, absences = comparisons
    items = []
    for item, name in ((gpa, "GPA"), (study, "weekly study time")):
        where = direction(item["value"], item["average"])
        items.append(
            {
                "text": f"Your {name} is {where} the dataset average.",
                "evidence": f"{item['value']:.2f}{item['unit']} against an average of {item['average']:.2f}{item['unit']}",
                "tone": {"above": "good", "below": "attention"}.get(where, "neutral"),
            }
        )

    upper = float(frame.Absences.quantile(0.75))
    lower = float(frame.Absences.quantile(0.25))
    count = int(row.Absences)
    if count >= upper:
        level, tone, rule = "relatively high", "attention", f"at or above the 75th percentile ({number(upper)})"
    elif count <= lower:
        level, tone, rule = "relatively low", "good", f"at or below the 25th percentile ({number(lower)})"
    else:
        level, tone, rule = (
            "in the middle range",
            "neutral",
            f"between the 25th and 75th percentiles ({number(lower)}–{number(upper)})",
        )
    items.append(
        {"text": f"Your absence count is {level}.", "evidence": f"{count} absences, {rule}", "tone": tone}
    )

    same = frame[frame.GradeClass == row.GradeClass]
    letter = LABELS["GradeClass"][int(row.GradeClass)]
    items.append(
        {
            "text": f"{len(same) / len(frame) * 100:.1f}% of records share your grade class, {letter}.",
            "evidence": f"{len(same)} of {len(frame)} records",
            "tone": "neutral",
        }
    )
    return items


def student_report(frame, text):
    row = find_student(frame, text)
    comparisons = [
        comparison(row, frame, "GPA", "GPA", "", 4),
        comparison(row, frame, "StudyTimeWeekly", "Weekly study time", " h", 20),
        comparison(row, frame, "Absences", "Absences", "", 30),
    ]
    return {
        "profile": profile(row),
        "dna": academic_dna(row, frame),
        "comparisons": comparisons,
        "insights": insights(row, frame, comparisons),
        "evaluation": evaluate(to_values(row)),
        "population": int(len(frame)),
    }


def example_students(frame):
    p = frame.GPA >= 2.5
    q = frame.Absences <= 10
    r = frame.StudyTimeWeekly >= 10
    groups = [
        ("Meets both benchmark conditions", p & q),
        ("Studies enough, GPA below 2.5", ~p & r),
        ("No conditions met", ~p & ~q & ~r),
    ]
    return [
        {"student_id": int(frame[mask].iloc[0].StudentID), "description": label}
        for label, mask in groups
        if mask.any()
    ]
