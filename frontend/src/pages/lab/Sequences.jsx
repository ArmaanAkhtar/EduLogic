import { useState } from 'react'
import { Field, MathText, NumberInput, Panel, RangeField, Segmented } from '../../components/ui.jsx'
import { arithmetic, DOUBLE_SUMMANDS, doubleSummation, fibonacci, formatNumber, geometric, SUMMANDS, summation } from '../../lib/sequences.js'

const TYPES = [
  { value: 'arithmetic', label: 'Arithmetic' },
  { value: 'geometric', label: 'Geometric' },
  { value: 'fibonacci', label: 'Fibonacci' },
  { value: 'sum', label: 'Summation' },
  { value: 'double', label: 'Double summation' },
]
const signed = (value) => (value < 0 ? `(${formatNumber(value)})` : formatNumber(value))

function Terms({ terms }) {
  return (
    <ol className="flex flex-wrap gap-2 tabular-nums">
      {terms.map((term, index) => (
        <li key={index} className="min-w-12 rounded-lg bg-canvas px-2.5 py-1.5 text-center">
          <span className="block font-semibold">{formatNumber(term)}</span>
          <span className="block text-sm text-muted">{index + 1}</span>
        </li>
      ))}
    </ol>
  )
}

function Working({ title, lines, result }) {
  return (
    <div>
      <h3 className="text-base">{title}</h3>
      {lines.map((line) => (
        <p key={line} className="mt-1.5 [overflow-wrap:anywhere]"><MathText className="text-lg">{line}</MathText></p>
      ))}
      <p className="mt-1.5 font-display text-xl font-bold [overflow-wrap:anywhere]">= {result}</p>
    </div>
  )
}

function Progression({ type }) {
  const [first, setFirst] = useState(type === 'geometric' ? 3 : 2)
  const [step, setStep] = useState(type === 'geometric' ? 2 : 3)
  const [count, setCount] = useState(8)
  const isArithmetic = type === 'arithmetic'
  const result = isArithmetic ? arithmetic(first, step, count) : geometric(first, step, count)
  return (
    <>
      <Panel title="Inputs">
        <div className="grid items-start gap-6 md:grid-cols-3">
          <Field label="First term, a"><NumberInput value={first} onChange={setFirst} min={-1000} max={1000} /></Field>
          <Field label={isArithmetic ? 'Common difference, d' : 'Common ratio, r'}>
            <NumberInput value={step} onChange={setStep} min={isArithmetic ? -1000 : -10} max={isArithmetic ? 1000 : 10} />
          </Field>
          <RangeField label="Number of terms, n" value={count} onChange={setCount} min={1} max={30} step={1} integer />
        </div>
      </Panel>
      <Panel title="Terms" description={isArithmetic ? 'Each term adds the common difference to the one before it.' : 'Each term multiplies the one before it by the common ratio.'}>
        <Terms terms={result.terms} />
      </Panel>
      <Panel title="Formulas and results">
        <div className="grid gap-8 md:grid-cols-2">
          <Working
            title={`Term ${count}`}
            lines={isArithmetic
              ? ['a_{n} = a + (n − 1)d', `= ${formatNumber(first)} + (${count} − 1) × ${signed(step)}`]
              : ['a_{n} = a × r^{n−1}', `= ${formatNumber(first)} × ${signed(step)}^{${count - 1}}`]}
            result={formatNumber(result.last)}
          />
          <Working
            title={`Sum of the first ${count} terms`}
            lines={isArithmetic
              ? ['S_{n} = n ÷ 2 × (2a + (n − 1)d)', `= ${count} ÷ 2 × (2 × ${signed(first)} + ${count - 1} × ${signed(step)})`]
              : step === 1
                ? ['S_{n} = n × a, because r = 1', `= ${count} × ${signed(first)}`]
                : ['S_{n} = a(1 − r^{n}) ÷ (1 − r)', `= ${formatNumber(first)} × (1 − ${signed(step)}^{${count}}) ÷ (1 − ${signed(step)})`]}
            result={formatNumber(result.sum)}
          />
        </div>
      </Panel>
    </>
  )
}

function Fibonacci() {
  const [first, setFirst] = useState(0)
  const [second, setSecond] = useState(1)
  const [count, setCount] = useState(12)
  const result = fibonacci(first, second, count)
  const last = result.terms.length - 1
  return (
    <>
      <Panel title="Inputs" description="The standard Fibonacci sequence starts with 0 and 1.">
        <div className="grid items-start gap-6 md:grid-cols-3">
          <Field label="First term"><NumberInput value={first} onChange={setFirst} min={-100} max={100} integer /></Field>
          <Field label="Second term"><NumberInput value={second} onChange={setSecond} min={-100} max={100} integer /></Field>
          <RangeField label="Number of terms" value={count} onChange={setCount} min={1} max={30} step={1} integer />
        </div>
      </Panel>
      <Panel title="Terms" description="Each term is the sum of the two before it.">
        <Terms terms={result.terms} />
      </Panel>
      <Panel title="Formulas and results">
        <div className="grid gap-8 md:grid-cols-2">
          <Working
            title={`Term ${count}`}
            lines={['F_{n} = F_{n−1} + F_{n−2}', count > 2 ? `= ${formatNumber(result.terms[last - 1])} + ${signed(result.terms[last - 2])}` : '= a starting value']}
            result={formatNumber(result.last)}
          />
          <Working title={`Sum of the first ${count} terms`} lines={['Add every term listed above']} result={formatNumber(result.sum)} />
        </div>
      </Panel>
    </>
  )
}

function Sum() {
  const [key, setKey] = useState('k')
  const [count, setCount] = useState(10)
  const result = summation(key, count)
  const shown = result.terms.length > 8 ? [...result.terms.slice(0, 5).map(formatNumber), '…', formatNumber(result.terms.at(-1))] : result.terms.map(formatNumber)
  return (
    <>
      <Panel title="Inputs">
        <div className="grid items-start gap-6 md:grid-cols-2">
          <Field label="Expression to add">
            <select className="control" value={key} onChange={(event) => setKey(event.target.value)}>
              {Object.entries(SUMMANDS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
            </select>
          </Field>
          <RangeField label="Upper limit, n" value={count} onChange={setCount} min={1} max={30} step={1} integer />
        </div>
      </Panel>
      <Panel title="Result">
        <Sigma top={count} bottom="k = 1" body={SUMMANDS[key].label} />
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <Working title="Adding term by term" lines={[shown.join(' + ')]} result={formatNumber(result.sum)} />
          <Working title="Closed formula" lines={[SUMMANDS[key].formula, `with n = ${count}`]} result={formatNumber(result.closed)} />
        </div>
      </Panel>
    </>
  )
}

function Sigma({ top, bottom, body }) {
  return (
    <span className="math inline-flex items-center gap-1.5 text-2xl text-primary">
      <span className="inline-flex flex-col items-center leading-none">
        <span className="text-base">{top}</span>
        <span className="text-4xl leading-tight">Σ</span>
        <span className="text-base"><MathText>{bottom}</MathText></span>
      </span>
      {body && <MathText>{body}</MathText>}
    </span>
  )
}

function DoubleSum() {
  const [key, setKey] = useState('product')
  const [rows, setRows] = useState(3)
  const [columns, setColumns] = useState(4)
  const result = doubleSummation(key, rows, columns)
  const cell = 'border-b border-line px-3 py-2 text-right tabular-nums'
  return (
    <>
      <Panel title="Inputs">
        <div className="grid items-start gap-6 md:grid-cols-3">
          <Field label="Expression to add">
            <select className="control" value={key} onChange={(event) => setKey(event.target.value)}>
              {Object.entries(DOUBLE_SUMMANDS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
            </select>
          </Field>
          <RangeField label="Outer limit, m" value={rows} onChange={setRows} min={1} max={8} step={1} integer />
          <RangeField label="Inner limit, n" value={columns} onChange={setColumns} min={1} max={8} step={1} integer />
        </div>
      </Panel>
      <Panel title="Result" description="For each i, the inner sum runs over every j. The outer sum then adds those row totals.">
        <div className="flex items-center gap-2">
          <Sigma top={rows} bottom="i = 1" />
          <Sigma top={columns} bottom="j = 1" body={DOUBLE_SUMMANDS[key].label} />
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="border-collapse">
            <thead>
              <tr>
                <td className={cell} />
                {result.grid[0].map((_, j) => (
                  <th key={j} scope="col" className={`${cell} whitespace-nowrap font-normal text-muted`}><MathText>{`j = ${j + 1}`}</MathText></th>
                ))}
                <th scope="col" className={`${cell} whitespace-nowrap bg-lavender text-sm`}>Row total</th>
              </tr>
            </thead>
            <tbody>
              {result.grid.map((row, i) => (
                <tr key={i}>
                  <th scope="row" className={`${cell} whitespace-nowrap font-normal text-muted`}><MathText>{`i = ${i + 1}`}</MathText></th>
                  {row.map((value, j) => <td key={j} className={cell}>{value}</td>)}
                  <td className={`${cell} bg-lavender font-semibold`}>{result.rowSums[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <Working title="Adding the row totals" lines={[result.rowSums.join(' + ')]} result={formatNumber(result.sum)} />
          <Working title="Closed formula" lines={[DOUBLE_SUMMANDS[key].formula, `with m = ${rows} and n = ${columns}`]} result={formatNumber(result.closed)} />
        </div>
      </Panel>
    </>
  )
}

export default function Sequences() {
  const [type, setType] = useState('arithmetic')
  return (
    <>
      <div>
        <Segmented label="Sequence or series" options={TYPES} value={type} onChange={setType} />
      </div>
      {(type === 'arithmetic' || type === 'geometric') && <Progression key={type} type={type} />}
      {type === 'fibonacci' && <Fibonacci />}
      {type === 'sum' && <Sum />}
      {type === 'double' && <DoubleSum />}
    </>
  )
}
