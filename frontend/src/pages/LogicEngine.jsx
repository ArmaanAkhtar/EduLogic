import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProofSheet from '../components/ProofSheet.jsx'
import RuleList from '../components/RuleList.jsx'
import ValueSource, { valuesFromReport } from '../components/ValueSource.jsx'
import {
  ErrorMessage,
  Field,
  Loading,
  MathText,
  Notice,
  NumberInput,
  PageHeader,
  Panel,
  Toggle,
  TruthBadge,
} from '../components/ui.jsx'
import { usePost } from '../hooks/useApi.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useStudent } from '../hooks/useStudent.jsx'
import { CONNECTIVES, DEFAULT_THRESHOLDS, conditionalFamily, explainConnective, statementTexts } from '../lib/logic.js'

function OperatorBench({ propositions, thresholds }) {
  const [first, setFirst] = useState('P')
  const [second, setSecond] = useState('Q')
  const truth = Object.fromEntries(propositions.map((item) => [item.symbol, item.value]))
  const texts = statementTexts(thresholds)
  const a = truth[first]
  const b = truth[second]
  const picker = (label, value, onChange) => (
    <Field label={label}>
      <select className="control" value={value} onChange={(event) => onChange(event.target.value)}>
        {propositions.map((item) => (
          <option key={item.symbol} value={item.symbol}>
            {item.symbol}: {item.statement}
          </option>
        ))}
      </select>
    </Field>
  )

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {picker('First proposition', first, setFirst)}
        {picker('Second proposition', second, setSecond)}
      </div>

      <h3 className="mt-8 text-base">Operators</h3>
      <ul className="mt-2">
        {['NOT', 'AND', 'OR', 'IMPLIES'].map((key) => {
          const operator = CONNECTIVES[key]
          const form = key === 'NOT' ? `¬${first}` : `${first} ${operator.symbol} ${second}`
          return (
            <li key={key} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-line py-3 md:grid-cols-[9rem_6rem_1fr_auto]">
              <span className="font-semibold">
                {operator.name}
              </span>
              <MathText className="order-3 md:order-none">{form}</MathText>
              <span className="order-4 col-span-2 text-sm text-muted md:order-none md:col-span-1">{explainConnective(key, a, b)}</span>
              <span className="order-2 md:order-none">
                <TruthBadge value={operator.test(a, b)} />
              </span>
            </li>
          )
        })}
      </ul>

      <h3 className="mt-8 text-base">The implication and its three relatives</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="table min-w-[640px]">
          <thead>
            <tr>
              <th scope="col">Statement</th>
              <th scope="col">Form</th>
              <th scope="col">In words</th>
              <th scope="col">For these values</th>
            </tr>
          </thead>
          <tbody>
            {conditionalFamily(first, second, a, b).map((item) => {
              const side = item.negated ? 'no' : 'yes'
              return (
                <tr key={item.key}>
                  <td className="font-semibold">{item.name}</td>
                  <td className="whitespace-nowrap">
                    <MathText>{item.form}</MathText>
                  </td>
                  <td className="text-sm text-muted">
                    If {texts[item.from[0]][side]}, then {texts[item.from[1]][side]}.
                  </td>
                  <td>
                    <TruthBadge value={item.value} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted">
        The original always agrees with the contrapositive, and the converse always agrees with the inverse.{' '}
        <Link to="/lab/conditionals" className="link">
          Test this on the dataset
        </Link>
      </p>
    </>
  )
}

export default function LogicEngine() {
  usePageTitle('Logic engine')
  const { report } = useStudent()
  const [values, setValues] = useState(() => valuesFromReport(report))
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS)
  const { data, error, retry } = usePost('/logic/evaluate', { values, thresholds }, 120)

  useEffect(() => {
    if (report) setValues(valuesFromReport(report))
  }, [report])

  const setValue = (key) => (value) => setValues((previous) => ({ ...previous, [key]: value }))
  const setThreshold = (key) => (value) => setThresholds((previous) => ({ ...previous, [key]: value }))
  const customised = JSON.stringify(thresholds) !== JSON.stringify(DEFAULT_THRESHOLDS)

  return (
    <>
      <PageHeader title="Logic engine">
        Four propositions go in, four rules are checked and one conclusion comes out. Every step is shown.
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Panel title="Input values">
            <ValueSource />
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
              <Field label="GPA">
                <NumberInput value={values.gpa} onChange={setValue('gpa')} min={0} max={4} />
              </Field>
              <Field label="Absences">
                <NumberInput value={values.absences} onChange={setValue('absences')} min={0} max={30} integer />
              </Field>
              <Field label="Study hours">
                <NumberInput value={values.study} onChange={setValue('study')} min={0} max={20} />
              </Field>
            </div>
            <div className="mt-4">
              <Toggle label="Tutoring" checked={values.tutoring} onChange={setValue('tutoring')} />
            </div>
          </Panel>
          <Panel
            title="Thresholds"
            action={
              customised && (
                <button type="button" className="link text-sm" onClick={() => setThresholds(DEFAULT_THRESHOLDS)}>
                  Reset
                </button>
              )
            }
          >
            <div className="grid grid-cols-2 gap-4">
              <Field label="Minimum GPA">
                <NumberInput value={thresholds.gpa} onChange={setThreshold('gpa')} min={0} max={4} />
              </Field>
              <Field label="Most absences">
                <NumberInput value={thresholds.absences} onChange={setThreshold('absences')} min={0} max={30} integer />
              </Field>
              <Field label="Least study hours">
                <NumberInput value={thresholds.study} onChange={setThreshold('study')} min={0} max={20} />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="grid min-w-0 content-start gap-6">
          <Notice>These are demonstration rules for a Discrete Mathematics course. They are not official university policy.</Notice>
          {error && <ErrorMessage error={error} onRetry={retry} />}
          {!data && !error && <Loading label="Evaluating the rules" />}
          {data && (
            <>
              <Panel title="Propositions and conclusion">
                <ProofSheet evaluation={data} />
              </Panel>
              <Panel title="Rules" description={`${data.activated.length} of ${data.rules.length} activated`}>
                <RuleList rules={data.rules} />
              </Panel>
              <Panel title="Combine two propositions">
                <OperatorBench propositions={data.propositions} thresholds={data.thresholds} />
              </Panel>
            </>
          )}
        </div>
      </div>
    </>
  )
}
