import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Recommendations from '../components/Recommendations.jsx'
import ValueSource, { EXAMPLE_VALUES, valuesFromReport } from '../components/ValueSource.jsx'
import { ErrorMessage, Loading, MathText, Notice, PageHeader, Panel, RangeField, Toggle, TruthBadge } from '../components/ui.jsx'
import { usePost } from '../hooks/useApi.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useStudent } from '../hooks/useStudent.jsx'

const EXAMPLE_CHANGE = { gpa: 2.8, study: 12, absences: 8, tutoring: false }

const ROWS = [
  { key: 'gpa', label: 'GPA', show: (value) => value.toFixed(2) },
  { key: 'study', label: 'Weekly study time', show: (value) => `${value.toFixed(2)} h` },
  { key: 'absences', label: 'Absences', show: (value) => value },
  { key: 'tutoring', label: 'Tutoring', show: (value) => (value ? 'Yes' : 'No') },
]

function StatusCell({ conclusion }) {
  return (
    <span className={`font-semibold ${conclusion.met ? 'text-success-ink' : 'text-danger-ink'}`}>
      {conclusion.met ? 'Met' : 'Not met'}
    </span>
  )
}

function ComparisonTable({ result }) {
  const { current, modified } = result
  const changed = new Set(result.changed_propositions.map((item) => item.symbol))
  const header = 'border-b border-line-strong px-2 py-2 text-left text-sm font-semibold sm:px-4'
  const cell = 'border-b border-line px-2 py-2.5 sm:px-4'
  const section = (label) => (
    <tr>
      <th colSpan={3} scope="colgroup" className="px-2 pb-1 pt-5 text-left text-sm font-semibold text-muted sm:px-4">
        {label}
      </th>
    </tr>
  )
  return (
    <table className="w-full table-fixed border-collapse tabular-nums">
      <colgroup>
        <col className="w-[42%]" />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <td className={header} />
          <th scope="col" className={header}>Current scenario</th>
          <th scope="col" className={`${header} rounded-t-lg bg-lavender text-primary`}>Modified scenario</th>
        </tr>
      </thead>
      <tbody>
        {section('Values')}
        {ROWS.map((row) => {
          const differs = current.values[row.key] !== modified.values[row.key]
          return (
            <tr key={row.key}>
              <th scope="row" className={`${cell} text-left font-medium`}>{row.label}</th>
              <td className={cell}>{row.show(current.values[row.key])}</td>
              <td className={`${cell} bg-lavender/60 ${differs ? 'font-bold' : 'text-muted'}`}>{row.show(modified.values[row.key])}</td>
            </tr>
          )
        })}
        {section('Propositions')}
        {current.propositions.map((item, index) => (
          <tr key={item.symbol}>
            <th scope="row" className={`${cell} text-left font-medium`}>
              <MathText className="mr-1.5 text-primary">{item.symbol}</MathText>
              {item.statement.replace('StudyTimeWeekly', 'Study time')}
              {changed.has(item.symbol) && <span className="ml-2 inline-block rounded bg-warning-soft px-1.5 text-sm font-semibold text-warning-ink">Changed</span>}
            </th>
            <td className={cell}>
              <TruthBadge value={item.value} />
            </td>
            <td className={`${cell} bg-lavender/60`}>
              <TruthBadge value={modified.propositions[index].value} />
            </td>
          </tr>
        ))}
        {section('Results')}
        <tr>
          <th scope="row" className={`${cell} text-left font-medium`}>Academic benchmark</th>
          <td className={cell}><StatusCell conclusion={current.conclusion} /></td>
          <td className={`${cell} bg-lavender/60`}><StatusCell conclusion={modified.conclusion} /></td>
        </tr>
        {current.rules.map((rule, index) => (
          <tr key={rule.id}>
            <th scope="row" className={`${cell} text-left font-medium`}>
              {rule.id}: {rule.conclusion}
            </th>
            <td className={`${cell} ${rule.fired ? 'font-semibold' : 'text-muted'}`}>{rule.fired ? 'Active' : 'Inactive'}</td>
            <td className={`${cell} bg-lavender/60 ${modified.rules[index].fired ? 'font-semibold' : 'text-muted'}`}>
              {modified.rules[index].fired ? 'Active' : 'Inactive'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Changes({ result }) {
  if (result.changed_propositions.length === 0) {
    return <p className="text-muted">No condition has changed between true and false yet. Move a value across its threshold to see an effect.</p>
  }
  return (
    <ul className="grid gap-3">
      {result.changed_propositions.map((item) => (
        <li key={item.symbol} className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <MathText className="text-xl text-primary">{item.symbol}</MathText>
          <span className="font-medium">{item.statement}</span>
          <span className="flex items-center gap-2">
            <TruthBadge value={item.before} />
            <ArrowRight size={16} aria-label="changed to" className="text-muted" />
            <TruthBadge value={item.after} />
          </span>
          <span className="text-sm text-muted tabular-nums">
            {item.before_evidence}, now {item.after_evidence}
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function Simulator() {
  usePageTitle('What-if simulator')
  const { report, selectStudent } = useStudent()
  const current = valuesFromReport(report)
  const [modified, setModified] = useState(current)
  const { data, error, retry } = usePost('/logic/compare', { current, modified }, 60)

  useEffect(() => setModified(valuesFromReport(report)), [report])

  const set = (key) => (value) => setModified((previous) => ({ ...previous, [key]: value }))
  const untouched = JSON.stringify(modified) === JSON.stringify(current)

  const loadExample = () => {
    selectStudent('')
    setTimeout(() => setModified(EXAMPLE_CHANGE), 0)
  }

  return (
    <>
      <PageHeader title="What-if simulator">
        Change the modified scenario and see which conditions, rules and recommendations follow.
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="grid grid-rows-[auto_1fr] gap-6">
          <Panel title="Current scenario">
            <ValueSource />
            {(report || untouched) && (
              <button type="button" className="link mt-3 text-sm" onClick={loadExample}>
                Load a worked example
              </button>
            )}
          </Panel>
          <Panel
            title="Modified scenario"
            className="self-start lg:sticky lg:top-20"
            action={
              <button type="button" className="button button-secondary button-small" disabled={untouched} onClick={() => setModified(current)}>
                Reset
              </button>
            }
          >
            <div className="grid gap-6">
              <RangeField label="GPA" value={modified.gpa} onChange={set('gpa')} min={0} max={4} step={0.01} />
              <RangeField label="Weekly study time" unit="h" value={modified.study} onChange={set('study')} min={0} max={20} step={0.25} />
              <RangeField label="Absences" value={modified.absences} onChange={set('absences')} min={0} max={30} step={1} integer />
              <Toggle label="Tutoring" checked={modified.tutoring} onChange={set('tutoring')} />
            </div>
          </Panel>
        </div>
        <div className="grid min-w-0 content-start gap-6">
          <Notice>
            This is a rule-based scenario tool, not a prediction. Studying more or missing fewer classes does not
            guarantee a higher GPA. You choose each value yourself.
          </Notice>
          {error && <ErrorMessage error={error} onRetry={retry} />}
          {!data && !error && <Loading label="Comparing the scenarios" />}
          {data && (
            <>
              <Panel title="What changed">
                <div aria-live="polite">
                  <Changes result={data} />
                </div>
              </Panel>
              <Panel title="Side by side">
                <ComparisonTable result={data} />
              </Panel>
              <Panel title="Recommendations for the modified scenario" description={`${data.modified.recommendations.length} now, ${data.current.recommendations.length} in the current scenario`}>
                <Recommendations items={data.modified.recommendations} />
              </Panel>
            </>
          )}
        </div>
      </div>
    </>
  )
}
