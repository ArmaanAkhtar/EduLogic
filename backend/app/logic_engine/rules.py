RULES = [
    {
        "id": "R1",
        "antecedent": "P ∧ Q",
        "conclusion": "Academic benchmark met",
        "meaning": "Both the GPA condition and the absence condition hold.",
        "tone": "success",
    },
    {
        "id": "R2",
        "antecedent": "¬P ∧ R",
        "conclusion": "Additional academic support recommended",
        "meaning": "Study time meets the threshold, but GPA does not.",
        "tone": "warning",
    },
    {
        "id": "R3",
        "antecedent": "Q ∧ S",
        "conclusion": "Attendance and tutoring conditions satisfied",
        "meaning": "Absences are within the limit and the student receives tutoring.",
        "tone": "success",
    },
    {
        "id": "R4",
        "antecedent": "¬P ∨ ¬Q",
        "conclusion": "Academic benchmark not met",
        "meaning": "At least one of the two benchmark conditions fails.",
        "tone": "danger",
    },
]

RECOMMENDATIONS = [
    {
        "id": "A1",
        "antecedent": "¬P",
        "issue": "GPA is below the benchmark",
        "fields": ["GPA"],
        "recommendation": "Arrange academic support: speak with a teacher or adviser and agree which topics to work on first.",
    },
    {
        "id": "A2",
        "antecedent": "¬R",
        "issue": "Weekly study time is below the threshold",
        "fields": ["StudyTimeWeekly"],
        "recommendation": "Set up a structured study schedule with fixed sessions across the week.",
    },
    {
        "id": "A3",
        "antecedent": "¬Q",
        "issue": "Absences are above the limit",
        "fields": ["Absences"],
        "recommendation": "Work on class attendance: find the most common reason for missing class and plan around it.",
    },
    {
        "id": "A4",
        "antecedent": "¬S ∧ ¬P",
        "issue": "GPA is below the benchmark and there is no tutoring",
        "fields": ["Tutoring", "GPA"],
        "recommendation": "Explore tutoring support, either a school programme or a peer study group.",
    },
]
