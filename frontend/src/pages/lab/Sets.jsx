import { useState } from 'react'
import { Link } from 'react-router-dom'
import Venn from '../../charts/Venn.jsx'
import { ErrorMessage, Loading, MathText, Panel, RangeField, TruthBadge } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'
import { useDataset } from '../../hooks/useDataset.jsx'
import { DEFAULT_THRESHOLDS } from '../../lib/logic.js'

export default function Sets() {
  const { version } = useDataset()
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS)
  const [selected, setSelected] = useState('intersection')
  const { data, error, retry } = useGet('/lab/sets', { ...thresholds, ...version }, 100)
  const set = (key) => (value) => setThresholds((previous) => ({ ...previous, [key]: value }))

  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (!data) return <Loading label="Building the sets" />

  const operation = data.operations.find((item) => item.key === selected)
  const { a, b, both, union } = data.inclusion_exclusion
  const n = (value) => value.toLocaleString('en-US')

  return (
    <>
      <Panel title="Define the sets" description={`The universal set U is all ${n(data.universe)} loaded student records.`}>
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          <RangeField label="A: minimum GPA" value={thresholds.gpa} onChange={set('gpa')} min={0} max={4} step={0.1} />
          <RangeField label="B: most absences" value={thresholds.absences} onChange={set('absences')} min={0} max={30} step={1} integer />
          <RangeField label="C: least study hours" value={thresholds.study} onChange={set('study')} min={0} max={20} step={0.5} />
        </div>
        <dl className="mt-6 grid gap-3 border-t border-line pt-5 md:grid-cols-3">
          {data.definitions.map((item) => (
            <div key={item.name}>
              <dt className="[overflow-wrap:anywhere]">
                <MathText>{`${item.name} = { x ∈ U : `}</MathText>
                {item.rule} <span className="math">{'}'}</span>
              </dt>
              <dd className="mt-1 text-muted">
                Cardinality <MathText>{`|${item.name}|`}</MathText> = <span className="font-semibold text-ink tabular-nums">{n(item.count)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Operations">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Set operation">
          {data.operations.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.key === selected}
              onClick={() => setSelected(item.key)}
              className={`min-h-11 rounded-[10px] border px-3.5 transition-colors ${
                item.key === selected ? 'border-primary bg-lavender text-primary' : 'border-line-strong hover:border-secondary'
              }`}
            >
              <MathText>{item.notation}</MathText>
            </button>
          ))}
        </div>
        <div className="mt-6 grid items-start gap-8 md:grid-cols-[1.15fr_1fr]">
          <Venn regions={data.regions} active={operation.regions} total={data.universe} />
          <div aria-live="polite">
            <p className="text-2xl">
              <MathText>{`|${operation.notation}|`}</MathText> = <span className="font-display font-bold">{n(operation.count)}</span>
            </p>
            <p className="mt-2">{operation.meaning}</p>
            <p className="mt-1 text-sm text-muted">
              {((operation.count / data.universe) * 100).toFixed(1)}% of U. Each number in the diagram counts one region, and
              the shaded regions add up to this cardinality.
            </p>
            {operation.count > 0 ? (
              <>
                <h3 className="mt-5 text-sm">
                  {operation.count > operation.sample.length ? `First ${operation.sample.length} members` : 'Members'}
                </h3>
                <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm tabular-nums">
                  {operation.sample.map((id) => (
                    <Link key={id} to={`/advisor?id=${id}`} className="text-primary hover:underline">
                      {id}
                    </Link>
                  ))}
                </p>
              </>
            ) : (
              <p className="mt-4 text-muted">
                This is the empty set, <span className="math">∅</span>.
              </p>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Subsets" description="A subset relation holds only if there is no counterexample.">
          <ul>
            {data.subsets.map((item) => (
              <li key={item.statement} className="border-b border-line py-3 first:pt-0 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <MathText>{item.statement}</MathText>
                  <TruthBadge value={item.holds} />
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  {item.holds
                    ? 'Every element of the left set is also in the right set.'
                    : `${n(item.counterexamples)} counterexample${item.counterexamples === 1 ? '' : 's'}, such as student ${item.example}.`}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Inclusion and exclusion" description="Adding two cardinalities counts the shared students twice, so the overlap is subtracted once.">
          <p className="text-lg">
            <MathText>|A ∪ B| = |A| + |B| − |A ∩ B|</MathText>
          </p>
          <p className="mt-2 text-lg tabular-nums">
            {n(a)} + {n(b)} − {n(both)} = <strong>{n(a + b - both)}</strong>
          </p>
          <p className="mt-3 text-muted">
            Counting the union directly in the dataset gives {n(union)}
            {union === a + b - both ? ', the same number.' : '.'}
          </p>
        </Panel>
      </div>
    </>
  )
}
