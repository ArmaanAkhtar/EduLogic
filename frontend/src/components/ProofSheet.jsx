import { MathText, TruthBadge } from './ui.jsx'

export default function ProofSheet({ evaluation, limit }) {
  const items = limit ? evaluation.propositions.filter((item) => limit.includes(item.symbol)) : evaluation.propositions
  const { conclusion } = evaluation
  return (
    <div>
      <dl>
        {items.map((item) => (
          <div
            key={item.symbol}
            className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-line py-3"
          >
            <dt className="text-2xl leading-none text-primary">
              <MathText>{item.symbol}</MathText>
            </dt>
            <dd>
              <span className="block font-medium [overflow-wrap:anywhere]">{item.statement}</span>
              <span className="block text-sm text-muted tabular-nums">{item.evidence}</span>
            </dd>
            <dd>
              <TruthBadge value={item.value} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-t-2 border-ink pt-4 [margin-top:-1px]">
        <span aria-hidden="true" className="math text-2xl leading-tight">
          ∴
        </span>
        <div>
          <p className={`font-display text-lg font-bold ${conclusion.met ? 'text-success-ink' : 'text-danger-ink'}`}>
            {conclusion.title}
          </p>
          <p className="mt-1 text-sm text-muted">{conclusion.reason}</p>
        </div>
      </div>
    </div>
  )
}
