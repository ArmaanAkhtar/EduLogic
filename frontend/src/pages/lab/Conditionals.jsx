import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage, Field, Loading, MathText, Panel, TruthBadge } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'
import { useDataset } from '../../hooks/useDataset.jsx'
import { conditionalFamily, DEFAULT_THRESHOLDS, statementTexts } from '../../lib/logic.js'

const TEXTS = statementTexts(DEFAULT_THRESHOLDS)
const SYMBOLS = ['P', 'Q', 'R', 'S']
const ROWS = [[true, true], [true, false], [false, true], [false, false]]
const letter = (value) => (
  <span className={value ? 'text-success-ink' : 'text-danger-ink'}>{value ? 'T' : 'F'}</span>
)

export default function Conditionals() {
  const { version } = useDataset()
  const [p, setP] = useState('P')
  const [q, setQ] = useState('Q')
  const { data, error, retry } = useGet('/logic/implication', { p, q, ...version })
  const forms = conditionalFamily(p, q, true, true)

  const select = (label, value, onChange) => (
    <Field label={label}>
      <select className="control" value={value} onChange={(event) => onChange(event.target.value)}>
        {SYMBOLS.map((symbol) => (
          <option key={symbol} value={symbol}>
            {symbol}: {TEXTS[symbol].yes}
          </option>
        ))}
      </select>
    </Field>
  )

  const broken = (key) => {
    const original = key === 'original' || key === 'contrapositive'
    return {
      total: original ? data.p_only : data.q_only,
      example: original ? data.p_only_example : data.q_only_example,
    }
  }

  return (
    <>
      <Panel title="Choose the two statements">
        <div className="grid gap-4 sm:grid-cols-2">
          {select('Antecedent (if)', p, setP)}
          {select('Consequent (then)', q, setQ)}
        </div>
      </Panel>

      <Panel title="Four related statements" description="Tested on every loaded record. One counterexample is enough to make a general statement false.">
        {error && <ErrorMessage error={error} onRetry={retry} />}
        {!data && !error && <Loading label="Searching for counterexamples" />}
        {data && (
          <ul>
            {forms.map((item) => {
              const side = item.negated ? 'no' : 'yes'
              const { total, example } = broken(item.key)
              return (
                <li key={item.key} className="grid gap-x-6 gap-y-1 border-b border-line py-5 first:pt-0 last:border-0 last:pb-0 md:grid-cols-[9rem_1fr_auto]">
                  <div>
                    <h3 className="text-base">{item.name}</h3>
                    <MathText className="text-xl text-primary">{item.form}</MathText>
                  </div>
                  <div>
                    <p>
                      If {TEXTS[item.from[0]][side]}, then {TEXTS[item.from[1]][side]}.
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {total === 0 ? (
                        `No counterexample among ${data.records.toLocaleString('en-US')} records.`
                      ) : (
                        <>
                          {total.toLocaleString('en-US')} counterexample{total === 1 ? '' : 's'}, such as student{' '}
                          <Link className="link" to={`/advisor?id=${example}`}>
                            {example}
                          </Link>
                          .
                        </>
                      )}
                    </p>
                  </div>
                  <div>
                    <TruthBadge value={total === 0} />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <Panel title="Which statements are equivalent">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="border-b-2 border-ink">
                {['P', 'Q'].map((name) => (
                  <th key={name} scope="col" className="whitespace-nowrap px-1 py-2 font-normal sm:px-3"><MathText>{name}</MathText></th>
                ))}
                {['P → Q', '¬Q → ¬P', 'Q → P', '¬P → ¬Q'].map((name, index) => (
                  <th key={name} scope="col" className={`whitespace-nowrap px-1 py-2 font-normal sm:px-3 ${index < 2 ? 'bg-lavender' : 'bg-warning-soft'}`}>
                    <MathText>{name}</MathText>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([a, b]) => {
                const [original, converse, inverse, contrapositive] = conditionalFamily('P', 'Q', a, b)
                return (
                  <tr key={`${a}${b}`} className="border-b border-line last:border-0">
                    <td className="px-1 py-2 sm:px-3">{letter(a)}</td>
                    <td className="px-1 py-2 sm:px-3">{letter(b)}</td>
                    {[original, contrapositive, converse, inverse].map((item, index) => (
                      <td key={item.key} className={`px-1 py-2 font-bold sm:px-3 ${index < 2 ? 'bg-lavender/60' : 'bg-warning-soft/60'}`}>
                        {letter(item.value)}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-5 max-w-[75ch]">
          The original and the contrapositive have identical columns, so they are logically equivalent. The converse and the
          inverse match each other as well. The two pairs differ in the second and third rows, which is why a true
          implication does not guarantee a true converse.
        </p>
      </Panel>
    </>
  )
}
