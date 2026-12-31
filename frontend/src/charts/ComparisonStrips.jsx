export default function ComparisonStrips({ items }) {
  const place = (item, value) => `${Math.min(100, (value / item.maximum) * 100)}%`
  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <li className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-primary" /> This student
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-[3px] rounded bg-warning" /> Dataset average
        </li>
      </ul>
      {items.map((item) => (
        <div key={item.column} className="border-b border-line py-5 last:border-0 last:pb-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-base">{item.label}</h3>
            <p className="text-sm text-muted tabular-nums">
              <span className="font-semibold text-ink">
                {item.column === 'Absences' ? item.value : item.value.toFixed(2)}
                {item.unit}
              </span>{' '}
              against an average of {item.average.toFixed(2)}
              {item.unit}
            </p>
          </div>
          <div className="relative mx-2 mt-4 h-1.5 rounded bg-[#dcdeea]" aria-hidden="true">
            <span
              className="absolute top-1/2 h-5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded bg-warning"
              style={{ left: place(item, item.average) }}
            />
            <span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-surface"
              style={{ left: place(item, item.value) }}
            />
          </div>
          <div className="mt-3 flex justify-between text-sm text-muted tabular-nums">
            <span>0</span>
            <span>
              Higher than {item.percent_below}% of records
            </span>
            <span>{item.maximum}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
