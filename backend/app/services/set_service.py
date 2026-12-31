from app.logic_engine.engine import number

REGIONS = ["", "A", "B", "C", "AB", "AC", "BC", "ABC"]


def memberships(frame, thresholds):
    return {
        "A": frame.GPA >= thresholds.gpa,
        "B": frame.Absences <= thresholds.absences,
        "C": frame.StudyTimeWeekly >= thresholds.study,
    }


OPERATIONS = [
    ("A", "A", "Every student in A.", lambda a, b, c: a),
    ("B", "B", "Every student in B.", lambda a, b, c: b),
    ("C", "C", "Every student in C.", lambda a, b, c: c),
    ("union", "A ∪ B", "Students in A, in B, or in both.", lambda a, b, c: a or b),
    ("intersection", "A ∩ B", "Students in A and also in B.", lambda a, b, c: a and b),
    ("difference", "A − B", "Students in A who are not in B.", lambda a, b, c: a and not b),
    ("reverse", "B − A", "Students in B who are not in A.", lambda a, b, c: b and not a),
    ("complement", "Aᶜ", "Every student in U who is not in A.", lambda a, b, c: not a),
    ("union3", "A ∪ B ∪ C", "Students in at least one of the three sets.", lambda a, b, c: a or b or c),
    ("intersection3", "A ∩ B ∩ C", "Students in all three sets.", lambda a, b, c: a and b and c),
    ("outside", "(A ∪ B ∪ C)ᶜ", "Students in none of the three sets.", lambda a, b, c: not (a or b or c)),
]

SUBSETS = [
    ("A", "B"),
    ("B", "A"),
    ("A", "C"),
    ("A ∩ B", "A"),
    ("A ∩ B", "A ∪ B"),
]


def analyse(frame, thresholds):
    sets = memberships(frame, thresholds)
    a, b, c = sets["A"], sets["B"], sets["C"]
    named = {"A": a, "B": b, "C": c, "A ∩ B": a & b, "A ∪ B": a | b}
    region = a.map({True: "A", False: ""}) + b.map({True: "B", False: ""}) + c.map({True: "C", False: ""})
    counts = region.value_counts()

    operations = []
    for key, notation, meaning, rule in OPERATIONS:
        included = [name for name in REGIONS if rule("A" in name, "B" in name, "C" in name)]
        members = frame[region.isin(included)]
        operations.append(
            {
                "key": key,
                "notation": notation,
                "meaning": meaning,
                "regions": included,
                "count": int(len(members)),
                "sample": [int(value) for value in members.StudentID.head(24)],
            }
        )

    subsets = []
    for left, right in SUBSETS:
        outside = frame[named[left] & ~named[right]]
        subsets.append(
            {
                "statement": f"{left} ⊆ {right}",
                "holds": bool(outside.empty),
                "counterexamples": int(len(outside)),
                "example": None if outside.empty else int(outside.iloc[0].StudentID),
            }
        )

    return {
        "universe": int(len(frame)),
        "definitions": [
            {"name": "A", "rule": f"GPA ≥ {number(thresholds.gpa)}", "count": int(a.sum())},
            {"name": "B", "rule": f"Absences ≤ {thresholds.absences}", "count": int(b.sum())},
            {"name": "C", "rule": f"StudyTimeWeekly ≥ {number(thresholds.study)}", "count": int(c.sum())},
        ],
        "regions": {name or "none": int(counts.get(name, 0)) for name in REGIONS},
        "operations": operations,
        "subsets": subsets,
        "inclusion_exclusion": {
            "a": int(a.sum()),
            "b": int(b.sum()),
            "both": int((a & b).sum()),
            "union": int((a | b).sum()),
        },
    }


def implication_counts(frame, thresholds, antecedent, consequent):
    sets = memberships(frame, thresholds)
    truth = {"P": sets["A"], "Q": sets["B"], "R": sets["C"], "S": frame.Tutoring == 1}
    p, q = truth[antecedent], truth[consequent]
    broken = frame[p & ~q]
    reverse = frame[~p & q]
    return {
        "records": int(len(frame)),
        "both": int((p & q).sum()),
        "p_only": int(len(broken)),
        "q_only": int(len(reverse)),
        "neither": int((~p & ~q).sum()),
        "p_only_example": None if broken.empty else int(broken.iloc[0].StudentID),
        "q_only_example": None if reverse.empty else int(reverse.iloc[0].StudentID),
    }
