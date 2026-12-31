import { MathText } from './ui.jsx'

export default function RuleList({ rules }) {
  return (
    <ul>
      {rules.map((rule) => (
        <li key={rule.id} className="border-b border-line py-5 first:pt-0 last:border-0 last:pb-0">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <p className="font-medium">
              <span className="mr-2 text-sm text-muted">{rule.id}</span>
              <MathText>{`(${rule.antecedent}) →`}</MathText> {rule.conclusion}
            </p>
            <span
              className={`shrink-0 rounded-md px-2 py-0.5 text-sm font-semibold ${
                rule.fired ? 'bg-primary text-white' : 'bg-[#eceef6] text-muted'
              }`}
            >
              {rule.fired ? 'Activated' : 'Not activated'}
            </span>
          </div>
          <p className="mt-2 text-sm">
            {rule.steps.map((step, index) => (
              <span key={step + index}>
                {index > 0 && <span className="text-faint"> = </span>}
                <MathText>{step}</MathText>
              </span>
            ))}
          </p>
          <p className="mt-2 max-w-[70ch] text-sm text-muted">{rule.explanation}</p>
        </li>
      ))}
    </ul>
  )
}
