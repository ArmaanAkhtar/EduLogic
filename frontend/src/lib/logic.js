export const CONNECTIVES = {
  NOT: { symbol: '¬', name: 'Negation', test: (a) => !a },
  AND: { symbol: '∧', name: 'Conjunction', test: (a, b) => a && b },
  OR: { symbol: '∨', name: 'Disjunction', test: (a, b) => a || b },
  XOR: { symbol: '⊕', name: 'Exclusive or', test: (a, b) => a !== b },
  IMPLIES: { symbol: '→', name: 'Implication', test: (a, b) => !a || b },
  IFF: { symbol: '↔', name: 'Biconditional', test: (a, b) => a === b },
}

export function explainConnective(key, a, b) {
  const word = (value) => (value ? 'true' : 'false')
  switch (key) {
    case 'NOT':
      return `The original proposition is ${word(a)}, so its negation is ${word(!a)}.`
    case 'AND':
      return a && b ? 'Both parts are true, so the conjunction is true.' : 'A conjunction needs both parts to be true. At least one is false here.'
    case 'OR':
      return a || b ? 'At least one part is true, which is enough for a disjunction.' : 'Both parts are false, the only case in which a disjunction is false.'
    case 'XOR':
      return a !== b ? 'Exactly one part is true, so exclusive or is true.' : 'The two parts match, so exclusive or is false.'
    case 'IMPLIES':
      if (!a) return 'The antecedent is false, so the implication is vacuously true. It makes no claim about this case.'
      return b ? 'The antecedent is true and so is the consequent, so the promise is kept.' : 'The antecedent is true but the consequent is false. This is the only case that breaks an implication.'
    default:
      return a === b ? 'Both sides have the same truth value, so the biconditional is true.' : 'The two sides have different truth values, so the biconditional is false.'
  }
}

export function conditionalFamily(p, q, a, b) {
  return [
    { key: 'original', name: 'Original', form: `${p} → ${q}`, value: !a || b, from: [p, q], negated: false },
    { key: 'converse', name: 'Converse', form: `${q} → ${p}`, value: !b || a, from: [q, p], negated: false },
    { key: 'inverse', name: 'Inverse', form: `¬${p} → ¬${q}`, value: a || !b, from: [p, q], negated: true },
    { key: 'contrapositive', name: 'Contrapositive', form: `¬${q} → ¬${p}`, value: b || !a, from: [q, p], negated: true },
  ]
}

export function statementTexts({ gpa, absences, study }) {
  return {
    P: { yes: `GPA is at least ${gpa}`, no: `GPA is below ${gpa}` },
    Q: { yes: `absences are ${absences} or fewer`, no: `absences are more than ${absences}` },
    R: { yes: `weekly study time is at least ${study} hours`, no: `weekly study time is under ${study} hours` },
    S: { yes: 'the student receives tutoring', no: 'the student does not receive tutoring' },
  }
}

export const DEFAULT_THRESHOLDS = { gpa: 2.5, absences: 10, study: 10 }
