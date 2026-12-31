from itertools import product

import pytest

from app.logic_engine.engine import AcademicValues, Thresholds, compare_scenarios, evaluate
from app.logic_engine.parser import ExpressionError, parse, truth_table

T, F = True, False


@pytest.mark.parametrize(
    "expression,expected",
    [
        ("P AND Q", [T, F, F, F]),
        ("P OR Q", [T, T, T, F]),
        ("P XOR Q", [F, T, T, F]),
        ("P IMPLIES Q", [T, F, T, T]),
        ("P IFF Q", [T, F, F, T]),
        ("NOT P", [F, T]),
        ("P -> Q", [T, F, T, T]),
        ("P ↔ Q", [T, F, F, T]),
    ],
)
def test_operator_truth_tables(expression, expected):
    table = truth_table(expression)
    assert [row["outputs"][-1] for row in table["rows"]] == expected


def test_precedence_and_associativity():
    assert parse("¬P ∧ Q ∨ R → S").text() == "((¬P ∧ Q) ∨ R) → S"
    assert parse("P -> Q -> R").text() == "P → (Q → R)"


@pytest.mark.parametrize(
    "expression,kind",
    [
        ("P ∨ ¬P", "tautology"),
        ("P ∧ ¬P", "contradiction"),
        ("P → Q", "contingency"),
        ("(P → Q) ↔ (¬Q → ¬P)", "tautology"),
        ("(Q → P) ↔ (¬P → ¬Q)", "tautology"),
        ("(P → Q) ↔ (Q → P)", "contingency"),
        ("((P → Q) ∧ P) → Q", "tautology"),
        ("((P → Q) ∧ ¬Q) → ¬P", "tautology"),
        ("((P → Q) ∧ (Q → R)) → (P → R)", "tautology"),
        ("((P ∨ Q) ∧ ¬P) → Q", "tautology"),
        ("P → (P ∨ Q)", "tautology"),
        ("(P ∧ Q) → P", "tautology"),
        ("((P → Q) ∧ Q) → P", "contingency"),
        ("((P → Q) ∧ ¬P) → ¬Q", "contingency"),
        ("¬(P ∧ Q) ↔ (¬P ∨ ¬Q)", "tautology"),
    ],
)
def test_classification(expression, kind):
    assert truth_table(expression)["classification"] == kind


@pytest.mark.parametrize("expression", ["", "P AND", "(P OR Q", "P Q", "P # Q", "AND P", "A&B&C&D&E&F", ")", "P)"])
def test_invalid_expressions(expression):
    with pytest.raises(ExpressionError):
        truth_table(expression)


def test_rules_match_their_definitions_for_all_inputs():
    for p, q, r, s in product([T, F], repeat=4):
        result = evaluate(
            AcademicValues(gpa=2.5 if p else 2.49, absences=10 if q else 11, study=10 if r else 9.99, tutoring=s)
        )
        truth = {item["symbol"]: item["value"] for item in result["propositions"]}
        assert truth == {"P": p, "Q": q, "R": r, "S": s}
        expected = {"R1": p and q, "R2": not p and r, "R3": q and s, "R4": not (p and q)}
        assert set(result["activated"]) == {key for key, fired in expected.items() if fired}
        assert result["conclusion"]["met"] == (p and q)
        actions = {"A1": not p, "A2": not r, "A3": not q, "A4": not p and not s}
        assert {item["id"] for item in result["recommendations"]} == {k for k, v in actions.items() if v}


def test_specification_what_if_example():
    result = compare_scenarios(
        AcademicValues(gpa=2.2, absences=15, study=6, tutoring=False),
        AcademicValues(gpa=2.8, absences=8, study=12, tutoring=False),
    )
    assert [item["symbol"] for item in result["changed_propositions"]] == ["P", "Q", "R"]
    assert all(not item["before"] and item["after"] for item in result["changed_propositions"])
    assert result["newly_activated"] == ["R1"]
    assert result["newly_deactivated"] == ["R4"]
    assert result["modified"]["recommendations"] == []


def test_thresholds_change_the_result():
    values = AcademicValues(gpa=2.8, absences=8, study=12, tutoring=True)
    assert evaluate(values)["conclusion"]["met"]
    assert not evaluate(values, Thresholds(gpa=3))["conclusion"]["met"]


def test_rounded_evidence_never_contradicts_the_result():
    result = evaluate(AcademicValues(gpa=2.4999, absences=5, study=9.9999, tutoring=False))
    assert result["propositions"][0]["evidence"] == "2.4999 ≥ 2.5"
    assert not result["propositions"][0]["value"]
