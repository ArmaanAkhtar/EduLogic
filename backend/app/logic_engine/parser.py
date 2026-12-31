import re
from dataclasses import dataclass
from itertools import product

SYMBOLS = {"NOT": "¬", "AND": "∧", "OR": "∨", "XOR": "⊕", "IMPLIES": "→", "IFF": "↔"}
PRECEDENCE = {"IFF": 1, "IMPLIES": 2, "OR": 3, "XOR": 4, "AND": 5}
MAX_VARIABLES = 5
MAX_LENGTH = 200

TOKEN_PATTERN = re.compile(
    r"\s*(?:(?P<IFF><->|<=>|↔|\bIFF\b|\bBICONDITIONAL\b)"
    r"|(?P<IMPLIES>->|=>|→|\bIMPLIES\b)"
    r"|(?P<NOT>¬|~|!|\bNOT\b)"
    r"|(?P<AND>∧|&&?|\bAND\b)"
    r"|(?P<XOR>⊕|\^|\bXOR\b)"
    r"|(?P<OR>∨|\|\|?|\bOR\b)"
    r"|(?P<OPEN>\()|(?P<CLOSE>\))"
    r"|(?P<VAR>\b[A-Z]\b))",
    re.IGNORECASE,
)


class ExpressionError(ValueError):
    pass


@dataclass(frozen=True)
class Var:
    name: str

    def evaluate(self, values):
        return values[self.name]

    def text(self):
        return self.name


@dataclass(frozen=True)
class Not:
    operand: object

    def evaluate(self, values):
        return not self.operand.evaluate(values)

    def text(self):
        return "¬" + wrap(self.operand)


@dataclass(frozen=True)
class Binary:
    operator: str
    left: object
    right: object

    def evaluate(self, values):
        return apply_operator(
            self.operator, self.left.evaluate(values), self.right.evaluate(values)
        )

    def text(self):
        return f"{wrap(self.left)} {SYMBOLS[self.operator]} {wrap(self.right)}"


def wrap(node):
    return f"({node.text()})" if isinstance(node, Binary) else node.text()


def apply_operator(operator, left, right):
    if operator == "AND":
        return left and right
    if operator == "OR":
        return left or right
    if operator == "XOR":
        return left != right
    if operator == "IMPLIES":
        return (not left) or right
    if operator == "IFF":
        return left == right
    raise ExpressionError(f"Unknown operator {operator}")


def tokenize(expression):
    if not expression.strip():
        raise ExpressionError("Enter an expression, for example (P ∧ Q) → R.")
    if len(expression) > MAX_LENGTH:
        raise ExpressionError(f"Keep the expression under {MAX_LENGTH} characters.")
    tokens = []
    position = 0
    text = expression.rstrip()
    while position < len(text):
        match = TOKEN_PATTERN.match(text, position)
        if not match:
            fragment = text[position:].strip().split()[0]
            raise ExpressionError(f"“{fragment}” is not a proposition or an operator.")
        kind = match.lastgroup
        value = match.group(kind).upper() if kind == "VAR" else match.group(kind)
        tokens.append((kind, value))
        position = match.end()
    return tokens


class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.index = 0

    def peek(self):
        return self.tokens[self.index][0] if self.index < len(self.tokens) else None

    def take(self):
        token = self.tokens[self.index]
        self.index += 1
        return token

    def expression(self, minimum=1):
        left = self.unary()
        while self.peek() in PRECEDENCE and PRECEDENCE[self.peek()] >= minimum:
            operator = self.take()[0]
            next_minimum = PRECEDENCE[operator] + (0 if operator == "IMPLIES" else 1)
            left = Binary(operator, left, self.expression(next_minimum))
        return left

    def unary(self):
        kind = self.peek()
        if kind is None:
            raise ExpressionError("The expression ends too early. A proposition is missing.")
        if kind == "NOT":
            self.take()
            return Not(self.unary())
        if kind == "OPEN":
            self.take()
            inner = self.expression()
            if self.peek() != "CLOSE":
                raise ExpressionError("A closing bracket is missing.")
            self.take()
            return inner
        if kind == "VAR":
            return Var(self.take()[1])
        raise ExpressionError(f"“{self.take()[1]}” appears where a proposition was expected.")


def parse(expression):
    parser = Parser(tokenize(expression))
    tree = parser.expression()
    if parser.peek() is not None:
        raise ExpressionError(f"An operator is missing before “{parser.take()[1]}”.")
    if len(variables(tree)) > MAX_VARIABLES:
        raise ExpressionError(f"Use at most {MAX_VARIABLES} different propositions.")
    return tree


def variables(node):
    if isinstance(node, Var):
        return {node.name}
    if isinstance(node, Not):
        return variables(node.operand)
    return variables(node.left) | variables(node.right)


def subexpressions(node):
    if isinstance(node, Var):
        return []
    if isinstance(node, Not):
        found = subexpressions(node.operand)
    else:
        found = subexpressions(node.left) + subexpressions(node.right)
    return list(dict.fromkeys(found + [node]))


def truth_table(expression):
    tree = parse(expression)
    names = sorted(variables(tree))
    columns = subexpressions(tree) or [tree]
    rows = []
    for combination in product([True, False], repeat=len(names)):
        values = dict(zip(names, combination))
        rows.append(
            {
                "inputs": list(combination),
                "outputs": [node.evaluate(values) for node in columns],
            }
        )
    results = [row["outputs"][-1] for row in rows]
    if all(results):
        kind = "tautology"
    elif not any(results):
        kind = "contradiction"
    else:
        kind = "contingency"
    return {
        "expression": tree.text(),
        "variables": names,
        "columns": [node.text() for node in columns],
        "rows": rows,
        "true_rows": sum(results),
        "classification": kind,
    }
