COLUMNS = {
    "StudentID": {"min": 1, "max": 9_999_999, "integer": True},
    "Age": {"min": 5, "max": 100, "integer": True},
    "Gender": {"min": 0, "max": 1, "integer": True},
    "Ethnicity": {"min": 0, "max": 3, "integer": True},
    "ParentalEducation": {"min": 0, "max": 4, "integer": True},
    "StudyTimeWeekly": {"min": 0, "max": 168, "integer": False},
    "Absences": {"min": 0, "max": 366, "integer": True},
    "Tutoring": {"min": 0, "max": 1, "integer": True},
    "ParentalSupport": {"min": 0, "max": 4, "integer": True},
    "Extracurricular": {"min": 0, "max": 1, "integer": True},
    "Sports": {"min": 0, "max": 1, "integer": True},
    "Music": {"min": 0, "max": 1, "integer": True},
    "Volunteering": {"min": 0, "max": 1, "integer": True},
    "GPA": {"min": 0, "max": 4, "integer": False},
    "GradeClass": {"min": 0, "max": 4, "integer": True},
}

LABELS = {
    "Gender": {0: "Male", 1: "Female"},
    "Ethnicity": {0: "Caucasian", 1: "African American", 2: "Asian", 3: "Other"},
    "ParentalEducation": {
        0: "None",
        1: "High School",
        2: "Some College",
        3: "Bachelor's",
        4: "Higher",
    },
    "ParentalSupport": {
        0: "None",
        1: "Low",
        2: "Moderate",
        3: "High",
        4: "Very High",
    },
    "GradeClass": {0: "A", 1: "B", 2: "C", 3: "D", 4: "F"},
}

ACTIVITIES = ["Extracurricular", "Sports", "Music", "Volunteering"]

GRADE_BANDS = {
    0: "GPA ≥ 3.5",
    1: "3.0 ≤ GPA < 3.5",
    2: "2.5 ≤ GPA < 3.0",
    3: "2.0 ≤ GPA < 2.5",
    4: "GPA < 2.0",
}


def grade_class_for_gpa(gpa):
    if gpa >= 3.5:
        return 0
    if gpa >= 3.0:
        return 1
    if gpa >= 2.5:
        return 2
    if gpa >= 2.0:
        return 3
    return 4
