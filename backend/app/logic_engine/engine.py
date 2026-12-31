from pydantic import BaseModel, Field

from app.logic_engine.parser import Binary, Not, Var, parse
from app.logic_engine.rules import RECOMMENDATIONS, RULES


class Thresholds(BaseModel):
    gpa: float = Field(2.5, ge=0, le=4)
    absences: int = Field(10, ge=0, le=30)
    study: float = Field(10, ge=0, le=20)


class AcademicValues(BaseModel):
    gpa: float = Field(ge=0, le=4)
    study: float = Field(ge=0, le=168)
    absences: int = Field(ge=0, le=366)
    tutoring: bool


def number(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def compare(value, operator, limit):
    shown = f"{value:.2f}"
    if operator == "≥" and value < limit and float(shown) >= limit:
        shown = f"{value:.4f}"
    return f"{shown} {operator} {number(limit)}"


def word(value):
    return "True" if value else "False"


def propositions(values, thresholds):
    return [
        {
            "symbol": "P",
            "statement": f"GPA ≥ {number(thresholds.gpa)}",
            "plain": f"GPA is at least {number(thresholds.gpa)}",
            "field": "GPA",
            "evidence": compare(values.gpa, "≥", thresholds.gpa),
            "value": values.gpa >= thresholds.gpa,
        },
        {
            "symbol": "Q",
            "statement": f"Absences ≤ {thresholds.absences}",
            "plain": f"absences are {thresholds.absences} or fewer",
            "field": "Absences",
            "evidence": f"{values.absences} ≤ {thresholds.absences}",
            "value": values.absences <= thresholds.absences,
        },
        {
            "symbol": "R",
            "statement": f"StudyTimeWeekly ≥ {number(thresholds.study)}",
            "plain": f"weekly study time is at least {number(thresholds.study)} hours",
            "field": "StudyTimeWeekly",
            "evidence": compare(values.study, "≥", thresholds.study),
            "value": values.study >= thresholds.study,
        },
        {
            "symbol": "S",
            "statement": "Tutoring = 1",
            "plain": "the student receives tutoring",
            "field": "Tutoring",
            "evidence": f"{int(values.tutoring)} = 1",
            "value": values.tutoring,
        },
    ]


def substitute(node, truth):
    if isinstance(node, Var):
        return word(truth[node.name])
    if isinstance(node, Not):
        return f"¬{substitute(node.operand, truth)}"
    symbol = {"AND": "∧", "OR": "∨"}[node.operator]
    return f"{substitute(node.left, truth)} {symbol} {substitute(node.right, truth)}"


def reduce_negations(node, truth):
    if isinstance(node, Binary):
        symbol = {"AND": "∧", "OR": "∨"}[node.operator]
        return f"{word(node.left.evaluate(truth))} {symbol} {word(node.right.evaluate(truth))}"
    return word(node.evaluate(truth))


def evaluate_rule(rule, truth):
    node = parse(rule["antecedent"])
    fired = node.evaluate(truth)
    steps = [rule["antecedent"], substitute(node, truth), reduce_negations(node, truth), word(fired)]
    steps = [step for index, step in enumerate(steps) if index == 0 or step != steps[index - 1]]
    if fired:
        explanation = (
            f"The rule ({rule['antecedent']}) → “{rule['conclusion']}” is given, and "
            f"{rule['antecedent']} is true. By modus ponens, the conclusion follows."
        )
    else:
        explanation = (
            f"{rule['antecedent']} is false, so this rule is not activated. A false antecedent "
            "does not prove the opposite conclusion; it only means this rule says nothing here."
        )
    return {**rule, "fired": fired, "steps": steps, "explanation": explanation}


def recommend(values, truth):
    recorded = {
        "GPA": f"GPA = {values.gpa:.2f}",
        "StudyTimeWeekly": f"StudyTimeWeekly = {values.study:.2f} hours",
        "Absences": f"Absences = {values.absences}",
        "Tutoring": f"Tutoring = {int(values.tutoring)}",
    }
    return [
        {
            "id": rule["id"],
            "issue": rule["issue"],
            "data": [recorded[field] for field in rule["fields"]],
            "rule": rule["antecedent"],
            "recommendation": rule["recommendation"],
        }
        for rule in RECOMMENDATIONS
        if parse(rule["antecedent"]).evaluate(truth)
    ]


def summarise(truth, items):
    p, q = truth["P"], truth["Q"]
    by_symbol = {item["symbol"]: item for item in items}
    if p and q:
        return {
            "met": True,
            "title": "Academic benchmark met",
            "reason": "P and Q are both true, so rule R1 is activated.",
        }
    failing = [by_symbol[symbol] for symbol in ("P", "Q") if not truth[symbol]]
    joined = " and ".join(f"{item['symbol']} ({item['statement']})" for item in failing)
    verb = "is" if len(failing) == 1 else "are"
    return {
        "met": False,
        "title": "Academic benchmark not met",
        "reason": f"{joined} {verb} false, so rule R4 is activated.",
    }


def evaluate(values, thresholds=None):
    limits = thresholds or Thresholds()
    items = propositions(values, limits)
    truth = {item["symbol"]: item["value"] for item in items}
    rules = [evaluate_rule(rule, truth) for rule in RULES]
    return {
        "values": values.model_dump(),
        "thresholds": limits.model_dump(),
        "propositions": items,
        "rules": rules,
        "activated": [rule["id"] for rule in rules if rule["fired"]],
        "conclusion": summarise(truth, items),
        "recommendations": recommend(values, truth),
    }


def compare_scenarios(current, modified, thresholds=None):
    before = evaluate(current, thresholds)
    after = evaluate(modified, thresholds)
    changes = [
        {
            "symbol": old["symbol"],
            "statement": old["statement"],
            "before": old["value"],
            "after": new["value"],
            "before_evidence": old["evidence"],
            "after_evidence": new["evidence"],
        }
        for old, new in zip(before["propositions"], after["propositions"])
        if old["value"] != new["value"]
    ]
    return {
        "current": before,
        "modified": after,
        "changed_propositions": changes,
        "newly_activated": [item for item in after["activated"] if item not in before["activated"]],
        "newly_deactivated": [item for item in before["activated"] if item not in after["activated"]],
    }
