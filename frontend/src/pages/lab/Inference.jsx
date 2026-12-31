import { useState } from 'react'
import TruthTable from '../../components/TruthTable.jsx'
import { ErrorMessage, Loading, MathText, Notice, Panel } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'

const FORMS = [
  {
    key: 'ponens', name: 'Modus ponens', valid: true, premises: ['P → Q', 'P'], conclusion: 'Q', proof: '((P → Q) ∧ P) → Q',
    example: ['If a student meets the GPA and absence conditions, the academic benchmark is met.', 'This student meets both conditions.', 'The academic benchmark is met.'],
    why: 'The implication promises Q whenever P holds, and P holds.',
  },
  {
    key: 'tollens', name: 'Modus tollens', valid: true, premises: ['P → Q', '¬Q'], conclusion: '¬P', proof: '((P → Q) ∧ ¬Q) → ¬P',
    example: ['If a student submitted the project, the portal shows a receipt.', 'The portal does not show a receipt.', 'The student did not submit the project.'],
    why: 'If P were true, Q would have to be true. Q is false, so P cannot be true.',
  },
  {
    key: 'hypothetical', name: 'Hypothetical syllogism', valid: true, premises: ['P → Q', 'Q → R'], conclusion: 'P → R', proof: '((P → Q) ∧ (Q → R)) → (P → R)',
    example: ['If a student passes Programming, the student may take Data Structures.', 'If a student may take Data Structures, the student may join the algorithms club.', 'If a student passes Programming, the student may join the algorithms club.'],
    why: 'Implications chain together. The conclusion of the first is the condition of the second.',
  },
  {
    key: 'disjunctive', name: 'Disjunctive syllogism', valid: true, premises: ['P ∨ Q', '¬P'], conclusion: 'Q', proof: '((P ∨ Q) ∧ ¬P) → Q',
    example: ['The student studies in the library or at home.', 'The student is not studying in the library.', 'The student is studying at home.'],
    why: 'At least one option is true. Removing one leaves the other.',
  },
  {
    key: 'addition', name: 'Addition', valid: true, premises: ['P'], conclusion: 'P ∨ Q', proof: 'P → (P ∨ Q)',
    example: ['The student receives tutoring.', 'The student receives tutoring or plays a sport.'],
    why: 'One true part is enough for a disjunction, whatever the other part says.',
  },
  {
    key: 'simplification', name: 'Simplification', valid: true, premises: ['P ∧ Q'], conclusion: 'P', proof: '(P ∧ Q) → P',
    example: ['The GPA is at least 2.5 and absences are 10 or fewer.', 'The GPA is at least 2.5.'],
    why: 'A conjunction is true only when both parts are true, so either part can be taken alone.',
  },
  {
    key: 'converse-error', name: 'Affirming the consequent', valid: false, premises: ['P → Q', 'Q'], conclusion: 'P', proof: '((P → Q) ∧ Q) → P',
    example: ['If a student is tutored, the student has a weekly session.', 'The student has a weekly session.', 'The student is tutored.'],
    why: 'The weekly session might be a study group. Q can be true for another reason.',
  },
  {
    key: 'inverse-error', name: 'Denying the antecedent', valid: false, premises: ['P → Q', '¬P'], conclusion: '¬Q', proof: '((P → Q) ∧ ¬P) → ¬Q',
    example: ['If a student studies 10 hours a week, the student passes the quiz.', 'The student does not study 10 hours a week.', 'The student does not pass the quiz.'],
    why: 'The implication says nothing about students who study less. Some of them may still pass.',
  },
]

export default function Inference() {
  const [selected, setSelected] = useState('ponens')
  const form = FORMS.find((item) => item.key === selected)
  const { data, error, retry } = useGet('/logic/truth-table', { expression: form.proof })
  const option = (item) => (
    <button
      key={item.key}
      type="button"
      aria-pressed={selected === item.key}
      onClick={() => setSelected(item.key)}
      className={`min-h-11 rounded-[10px] border px-3.5 text-sm font-semibold transition-colors ${
        selected === item.key ? 'border-primary bg-lavender text-primary' : 'border-line-strong hover:border-secondary'
      }`}
    >
      {item.name}
    </button>
  )

  return (
    <>
      <Panel title="Choose an argument form">
        <div className="flex flex-wrap gap-2">{FORMS.filter((item) => item.valid).map(option)}</div>
        <p className="mb-2 mt-5 text-sm font-semibold text-muted">Common fallacies</p>
        <div className="flex flex-wrap gap-2">{FORMS.filter((item) => !item.valid).map(option)}</div>
      </Panel>

      <Panel title={form.name}>
        <div className="grid gap-8 md:grid-cols-[auto_1fr] md:gap-12">
          <div className="min-w-40 text-2xl">
            {form.premises.map((premise) => (
              <p key={premise}><MathText>{premise}</MathText></p>
            ))}
            <p className="mt-2 border-t-2 border-ink pt-2">
              <MathText>{`∴ ${form.conclusion}`}</MathText>
            </p>
          </div>
          <div>
            {form.example.slice(0, -1).map((line) => (
              <p key={line} className="mb-1.5">{line}</p>
            ))}
            <p className="mt-3 border-t border-line-strong pt-3 font-semibold">Therefore: {form.example.at(-1)}</p>
          </div>
        </div>
        <Notice tone={form.valid ? 'success' : 'danger'} className="mt-6">
          {form.valid ? 'Valid.' : 'Not valid.'} {form.why}
        </Notice>
      </Panel>

      <Panel title="Check it with a truth table" description="An argument is valid when “premises imply conclusion” is a tautology.">
        {error && <ErrorMessage error={error} onRetry={retry} />}
        {!data && !error && <Loading label="Building the table" />}
        {data && (
          <>
            <TruthTable table={data} highlightRow={(row) => !row.outputs.at(-1)} />
            <p className="mt-4">
              {data.classification === 'tautology'
                ? 'The last column is true in every row, so the argument form is valid.'
                : 'In the highlighted row the premises are true and the conclusion is false. That single row makes the argument form invalid.'}
            </p>
          </>
        )}
      </Panel>
    </>
  )
}
