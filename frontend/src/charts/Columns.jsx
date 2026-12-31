import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export const AXIS = { fontSize: 13, fill: '#5F667D' }
const BASE = '#8179C7'
const FADED = '#C9C5E6'
const STRONG = '#514B91'

export function ChartTip({ children }) {
  return <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-panel">{children}</div>
}

function Tip({ active, payload, total, unit }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <ChartTip>
      <p className="font-semibold">
        {row.label}
        {unit}
      </p>
      <p className="tabular-nums">
        {row.count.toLocaleString('en-US')} students ({total ? ((row.count / total) * 100).toFixed(1) : 0}%)
      </p>
    </ChartTip>
  )
}

export const inBucket = (bucket, value) =>
  value >= bucket.from && (value < bucket.to || (bucket.last && value <= bucket.to))

export default function Columns({ title, data, isHighlighted, highlightLabel, unit = '', axisLabel, height = 220 }) {
  const total = data.reduce((sum, row) => sum + row.count, 0)
  const marked = isHighlighted ? data.find(isHighlighted) : null
  return (
    <figure className="min-w-0">
      <figcaption>
        <h3 className="text-base">{title}</h3>
        <p className="mt-0.5 text-sm text-muted">
          {marked ? (
            <>
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />
              {highlightLabel}: {marked.label}
              {unit}
            </>
          ) : (
            `${total.toLocaleString('en-US')} students`
          )}
        </p>
      </figcaption>
      <div className="mt-3" style={{ height }} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: axisLabel ? 18 : 0 }} barCategoryGap={2} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#E8EAF2" />
            <XAxis
              dataKey="label"
              tick={AXIS}
              tickLine={false}
              axisLine={{ stroke: '#CFD3E1' }}
              interval="preserveStartEnd"
              minTickGap={6}
              label={axisLabel ? { value: axisLabel, position: 'insideBottom', offset: -14, ...AXIS } : undefined}
            />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={42} allowDecimals={false} />
            <Tooltip content={<Tip total={total} unit={unit} />} cursor={{ fill: '#F1F2F9' }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
              {data.map((row) => (
                <Cell key={row.label} fill={marked ? (row === marked ? STRONG : FADED) : BASE} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-1 text-sm">
        <summary className="w-fit text-muted hover:text-ink">Show as table</summary>
        <table className="table mt-2">
          <thead>
            <tr>
              <th scope="col">{axisLabel || 'Group'}</th>
              <th scope="col" className="!text-right">Students</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td className="text-right">{row.count.toLocaleString('en-US')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
