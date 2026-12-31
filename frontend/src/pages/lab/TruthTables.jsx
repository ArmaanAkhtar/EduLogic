import { useRef, useState } from 'react'
import TruthTable from '../../components/TruthTable.jsx'
import { ErrorMessage, Loading, MathText, Panel } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'

const PRESETS = [
  { label: 'NOT', value: '¬P' },
  { label: 'AND', value: 'P ∧ Q' },
  { label: 'OR', value: 'P ∨ Q' },
  { label: 'XOR', value: 'P ⊕ Q' },
  { label: 'IMPLIES', value: 'P → Q' },
  { label: 'BICONDITIONAL', value: 'P ↔ Q' },
]
const MORE = [
  { label: 'Benchmark rule', value: '(P ∧ Q) → R' },
  { label: 'De Morgan’s law', value: '¬(P ∧ Q) ↔ (¬P ∨ ¬Q)' },
  { label: 'Contradiction', value: 'P ∧ ¬P' },
]
const KEYS = ['P', 'Q', 'R', 'S', '¬', '∧', '∨', '⊕', '→', '↔', '(', ')']

const KIND = {
  tautology: 'It is true in every row, so it is a tautology.',
  contradiction: 'It is false in every row, so it is a contradiction.',
  contingency: 'It is true in some rows and false in others, so it is a contingency.',
}

export default function TruthTables() {
  const [expression, setExpression] = useState('P → Q')
  const input = useRef(null)
  const { data, error, retry } = useGet('/logic/truth-table', { expression: expression.trim() || ' ' }, 200)

  const insert = (symbol) => {
    const field = input.current
    const start = field.selectionStart ?? expression.length
    const end = field.selectionEnd ?? expression.length
    const spaced = ['∧', '∨', '⊕', '→', '↔'].includes(symbol) ? ` ${symbol} ` : symbol
    setExpression(expression.slice(0, start) + spaced + expression.slice(end))
    requestAnimationFrame(() => {
      field.focus()
      field.setSelectionRange(start + spaced.length, start + spaced.length)
    })
  }

  const chip = (item) => (
    <button
      key={item.value}
      type="button"
      aria-pressed={expression === item.value}
      onClick={() => setExpression(item.value)}
      className={`min-h-11 rounded-[10px] border px-3.5 text-sm font-semibold transition-colors ${
        expression === item.value ? 'border-primary bg-lavender text-primary' : 'border-line-strong hover:border-secondary'
      }`}
    >
      {item.label}
    </button>
  )

  return (
    <>
      <Panel title="Choose an operator or write an expression">
        <div className="flex flex-wrap gap-2">{PRESETS.map(chip)}</div>
        <div className="mt-2 flex flex-wrap gap-2">{MORE.map(chip)}</div>
        <label htmlFor="expression" className="mb-1.5 mt-6 block font-semibold">
          Expression
        </label>
        <input
          id="expression"
          ref={input}
          className="control math !h-12 !text-lg"
          value={expression}
          maxLength={200}
          spellCheck="false"
          autoComplete="off"
          onChange={(event) => setExpression(event.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Insert a symbol">
          {KEYS.map((symbol) => (
            <button
              key={symbol}
              type="button"
              className="math h-10 min-w-10 rounded-lg border border-line-strong bg-canvas px-2 hover:border-secondary"
              onClick={() => insert(symbol)}
            >
              {symbol}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          You can also type words, such as (P AND Q) IMPLIES NOT R. The order of operations is NOT, AND, XOR, OR, IMPLIES,
          BICONDITIONAL.
        </p>
      </Panel>
      {error && <ErrorMessage error={error} onRetry={retry} />}
      {!data && !error && <Loading label="Building the table" />}
      {data && (
        <Panel title="Truth table">
          <p className="mb-5">
            <MathText className="text-lg text-primary">{data.expression}</MathText> has {data.variables.length} proposition
            {data.variables.length === 1 ? '' : 's'}, so the table has 2<sup>{data.variables.length}</sup> = {data.rows.length} rows. The
            result is true in {data.true_rows}. {KIND[data.classification]}
          </p>
          <TruthTable table={data} />
        </Panel>
      )}
    </>
  )
}
