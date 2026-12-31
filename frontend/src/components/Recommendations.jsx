import { MathText } from './ui.jsx'

export default function Recommendations({ items }) {
  if (items.length === 0) {
    return (
      <p className="text-muted">
        No recommendation rule is activated. All of the GPA, absence and study-time conditions hold for these values.
      </p>
    )
  }
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} className="border-b border-line py-4 first:pt-0 last:border-0 last:pb-0">
          <p className="font-display font-bold">{item.issue}</p>
          <p className="mt-1">{item.recommendation}</p>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
            <div className="flex gap-1.5">
              <dt>Data:</dt>
              <dd className="tabular-nums text-ink">{item.data.join(', ')}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt>Triggered rule:</dt>
              <dd className="text-ink">
                {item.id}, <MathText>{item.rule}</MathText> is true
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  )
}
