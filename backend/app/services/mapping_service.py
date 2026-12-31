from app.utils.schema import ACTIVITIES, LABELS


def gpa_mapping(frame, decimals):
    values = frame.GPA if decimals is None else frame.GPA.round(decimals)
    counts = values.value_counts()
    shared = counts[counts > 1].sort_index(ascending=False)
    collision = None
    if not shared.empty:
        output = shared.index[0]
        members = frame[values == output].StudentID
        collision = {
            "output": float(output),
            "inputs": [int(item) for item in members.head(6)],
            "total": int(len(members)),
        }
    return {
        "key": "gpa",
        "name": "StudentID → GPA",
        "domain": f"The {len(frame)} loaded StudentID values",
        "codomain": "Real numbers from 0 to 4",
        "domain_size": int(len(frame)),
        "range_size": int(len(counts)),
        "range_text": f"{len(counts)} distinct GPA values, from {values.min():.2f} to {values.max():.2f}",
        "injective": bool(len(counts) == len(frame)),
        "onto": False,
        "onto_reason": "A finite set of students cannot cover every real number from 0 to 4.",
        "collision": collision,
        "pairs": [
            {"input": str(int(row.StudentID)), "output": f"{row.GPA:.4f}" if decimals is None else f"{row.GPA:.{decimals}f}"}
            for row in frame.head(7).itertuples()
        ],
    }


def grade_mapping(frame):
    counts = frame.GradeClass.value_counts()
    biggest = int(counts.index[0])
    members = frame[frame.GradeClass == biggest].StudentID
    onto = len(counts) == 5
    absent = [LABELS["GradeClass"][code] for code in range(5) if code not in counts.index]
    return {
        "key": "grade",
        "name": "StudentID → GradeClass",
        "domain": f"The {len(frame)} loaded StudentID values",
        "codomain": "{0, 1, 2, 3, 4}",
        "domain_size": int(len(frame)),
        "range_size": int(len(counts)),
        "range_text": "{" + ", ".join(str(code) for code in sorted(counts.index)) + "}",
        "injective": bool(counts.max() == 1),
        "onto": onto,
        "onto_reason": "Every grade class has at least one student."
        if onto
        else f"No loaded student has grade {', '.join(absent)}.",
        "collision": None
        if counts.max() == 1
        else {
            "output": biggest,
            "inputs": [int(item) for item in members.head(6)],
            "total": int(len(members)),
        },
        "pairs": [
            {"input": str(int(row.StudentID)), "output": str(int(row.GradeClass))}
            for row in frame.head(7).itertuples()
        ],
    }


def letter_mapping():
    return {
        "key": "letter",
        "name": "GradeClass → Letter",
        "domain": "{0, 1, 2, 3, 4}",
        "codomain": "{A, B, C, D, F}",
        "domain_size": 5,
        "range_size": 5,
        "range_text": "{A, B, C, D, F}",
        "injective": True,
        "onto": True,
        "onto_reason": "Every letter is the image of one grade class code.",
        "collision": None,
        "pairs": [
            {"input": str(code), "output": letter} for code, letter in LABELS["GradeClass"].items()
        ],
    }


def activity_graph(frame, limit):
    active = frame[frame[ACTIVITIES].sum(axis=1) > 0].head(limit)
    return {
        "students": [str(int(value)) for value in active.StudentID],
        "activities": ACTIVITIES,
        "edges": [
            [str(int(row.StudentID)), name]
            for _, row in active.iterrows()
            for name in ACTIVITIES
            if row[name] == 1
        ],
    }
