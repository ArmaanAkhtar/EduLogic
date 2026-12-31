import { useState } from 'react'
import { MathText, Panel, Segmented, TruthBadge } from '../../components/ui.jsx'
import { CONNECTIVES, DEFAULT_THRESHOLDS, explainConnective, statementTexts } from '../../lib/logic.js'

const TEXTS = statementTexts(DEFAULT_THRESHOLDS)
const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const PHRASES = {
  NOT: () => TEXTS.P.no,
  AND: () => `${TEXTS.P.yes} and ${TEXTS.Q.yes}`,
  OR: () => `${TEXTS.P.yes}, or ${TEXTS.Q.yes}, or both`,
  IMPLIES: () => `If ${TEXTS.P.yes}, then ${TEXTS.Q.yes}`,
  IFF: () => `${TEXTS.P.yes} if and only if ${TEXTS.Q.yes}`,
}

const USES = {
  NOT: 'Describes a student who misses the GPA condition.',
  AND: 'The benchmark rule uses this. Both conditions must hold.',
  OR: 'Suits a rule that accepts either condition as enough.',
  IMPLIES: 'Every EduLogic rule has this shape: if the conditions hold, the conclusion follows.',
  IFF: 'Claims that the two conditions always hold together or fail together.',
}

export default function Propositions() {
  const [p, setP] = useState(true)
  const [q, setQ] = useState(false)
  const options = [
    { value: true, label: 'True' },
    { value: false, label: 'False' },
  ]
  return (
    <>
      <Panel title="Set the truth values" description="A proposition is a statement that is either true or false, never both.">
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            ['P', TEXTS.P.yes, p, setP],
            ['Q', TEXTS.Q.yes, q, setQ],
          ].map(([symbol, text, value, onChange]) => (
            <div key={symbol} className="flex flex-wrap items-center justify-between gap-3">
              <p>
                <MathText className="mr-2 text-2xl text-primary">{symbol}</MathText>
                {sentence(text)}
              </p>
              <Segmented label={`Truth value of ${symbol}`} options={options} value={value} onChange={onChange} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Five connectives">
        <ul>
          {['AND', 'OR', 'NOT', 'IMPLIES', 'IFF'].map((key) => {
            const item = CONNECTIVES[key]
            return (
              <li key={key} className="grid gap-x-6 gap-y-1 border-b border-line py-5 first:pt-0 last:border-0 last:pb-0 md:grid-cols-[10rem_1fr_auto]">
                <div>
                  <h3 className="text-base">{item.name}</h3>
                  <MathText className="text-xl text-primary">{key === 'NOT' ? '¬P' : `P ${item.symbol} Q`}</MathText>
                </div>
                <div>
                  <p className="font-medium">{sentence(PHRASES[key]())}.</p>
                  <p className="mt-1">{explainConnective(key, p, q)}</p>
                  <p className="mt-1 text-sm text-muted">{USES[key]}</p>
                </div>
                <div>
                  <TruthBadge value={item.test(p, q)} />
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>
    </>
  )
}
