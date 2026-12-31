import { useState } from 'react'
import MappingDiagram from '../../charts/MappingDiagram.jsx'
import { ErrorMessage, Loading, Panel, Segmented } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'
import { useDataset } from '../../hooks/useDataset.jsx'

const MAPPINGS = [
  { value: 'gpa', label: 'StudentID to GPA' },
  { value: 'grade', label: 'StudentID to GradeClass' },
  { value: 'letter', label: 'GradeClass to letter' },
]
const PRECISION = [
  { value: null, label: 'Exact' },
  { value: 2, label: '2 decimals' },
  { value: 1, label: '1 decimal' },
  { value: 0, label: 'Whole' },
]

function Property({ name, value, children }) {
  return (
    <div className="grid gap-x-6 border-b border-line py-3.5 first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[9rem_3rem_1fr]">
      <dt className="font-semibold">{name}</dt>
      <dd className={`font-bold ${value ? 'text-success-ink' : 'text-danger-ink'}`}>{value ? 'Yes' : 'No'}</dd>
      <dd className="text-muted">{children}</dd>
    </div>
  )
}

export default function Functions() {
  const { version } = useDataset()
  const [name, setName] = useState('gpa')
  const [decimals, setDecimals] = useState(null)
  const { data, error, retry } = useGet(`/lab/mapping/${name}`, { decimals: name === 'gpa' ? decimals : null, ...version })
  const n = (value) => value.toLocaleString('en-US')
  const bijective = data?.injective && data?.onto

  return (
    <>
      <Panel title="Choose a mapping">
        <Segmented label="Mapping" options={MAPPINGS} value={name} onChange={setName} />
        {name === 'gpa' && (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold">Round GPA to</p>
            <Segmented label="GPA precision" options={PRECISION} value={decimals} onChange={setDecimals} />
            <p className="mt-2 text-sm text-muted">Rounding changes the function. Watch whether it stays one-to-one.</p>
          </div>
        )}
      </Panel>
      {error && <ErrorMessage error={error} onRetry={retry} />}
      {!data && !error && <Loading label="Reading the mapping" />}
      {data && (
        <>
          <Panel
            title={data.name.replace('→', 'to')}
            description={name === 'letter' ? 'The complete mapping, from the dataset’s documentation.' : `The first ${data.pairs.length} records of ${n(data.domain_size)}.`}
          >
            <MappingDiagram pairs={data.pairs} inputName="Domain" outputName={name === 'letter' ? 'Codomain' : 'Images'} />
            <dl className="mt-6 grid gap-5 border-t border-line pt-5 sm:grid-cols-3">
              {[
                ['Domain', data.domain, 'All allowed inputs'],
                ['Codomain', data.codomain, 'All values an output may take'],
                ['Range', data.range_text, 'The outputs that actually occur'],
              ].map(([term, value, meaning]) => (
                <div key={term}>
                  <dt className="font-semibold">{term}</dt>
                  <dd>{value}</dd>
                  <dd className="text-sm text-muted">{meaning}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title="Properties of this mapping" description="Checked against every element of the domain.">
            <dl>
              <Property name="Function" value>
                {name === 'letter'
                  ? 'Each grade code has exactly one letter.'
                  : 'Each StudentID appears once in the cleaned data, so it has exactly one output.'}
              </Property>
              <Property name="One-to-one" value={data.injective}>
                {data.injective
                  ? `${n(data.domain_size)} inputs give ${n(data.range_size)} different outputs. No output is shared.`
                  : `${n(data.collision.total)} inputs share the output ${data.collision.output}, including ${data.collision.inputs.slice(0, 3).join(', ')}.`}
              </Property>
              <Property name="Many-to-one" value={!data.injective}>
                {data.injective ? 'No two inputs share an output.' : `${n(data.domain_size)} inputs give only ${n(data.range_size)} different outputs.`}
              </Property>
              <Property name="Onto" value={data.onto}>
                {data.onto_reason}
              </Property>
              <Property name="Has an inverse" value={bijective}>
                {bijective
                  ? 'It is one-to-one and onto, so it is a bijection. Reversing every arrow gives a function: A returns to 0, B to 1 and so on.'
                  : `A function has an inverse only if it is a bijection. This one is ${[!data.injective && 'not one-to-one', !data.onto && 'not onto'].filter(Boolean).join(' and ')}.`}
              </Property>
            </dl>
          </Panel>
          <Panel title="Relation or function">
            <p className="max-w-[75ch]">
              A relation is any set of ordered pairs. A function is a relation in which every input is paired with exactly one
              output. “Student takes course” is a relation but not a function, because one student can take several courses.
              “StudentID to GPA” is a function, because a record holds exactly one GPA.
            </p>
          </Panel>
        </>
      )}
    </>
  )
}
