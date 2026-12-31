import { useId } from 'react'

const CIRCLES = { A: [165, 140], B: [255, 140], C: [210, 218] }
const RADIUS = 84
const LABELS = {
  A: [128, 118],
  B: [292, 118],
  C: [210, 266],
  AB: [210, 108],
  AC: [160, 189],
  BC: [260, 189],
  ABC: [210, 165],
  '': [382, 296],
}
const NAMES = { A: [92, 62], B: [328, 62], C: [124, 290] }

export default function Venn({ regions, active, total }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const keys = Object.keys(LABELS)
  const summary = keys.map((key) => `${key ? key.split('').join(' and ') : 'none'}: ${regions[key || 'none']}`).join(', ')
  return (
    <svg viewBox="0 0 420 320" className="w-full" role="img" aria-label={`Venn diagram of ${total} students. Exactly in ${summary}`}>
      <defs>
        {Object.entries(CIRCLES).map(([name, [x, y]]) => (
          <clipPath key={name} id={`${id}in${name}`}>
            <circle cx={x} cy={y} r={RADIUS} />
          </clipPath>
        ))}
        {keys.map((key) => (
          <mask key={key || 'none'} id={`${id}mask${key || 'none'}`}>
            <rect width="420" height="320" fill="white" />
            {Object.entries(CIRCLES)
              .filter(([name]) => !key.includes(name))
              .map(([name, [x, y]]) => (
                <circle key={name} cx={x} cy={y} r={RADIUS} fill="black" />
              ))}
          </mask>
        ))}
      </defs>
      <rect x="1" y="1" width="418" height="318" rx="10" fill="#FFFFFF" stroke="#CFD3E1" />
      {keys
        .filter((key) => active.includes(key))
        .map((key) => (
          <g key={key || 'none'} mask={`url(#${id}mask${key || 'none'})`}>
            {key
              .split('')
              .reduce(
                (child, name) => <g clipPath={`url(#${id}in${name})`}>{child}</g>,
                <rect x="1.5" y="1.5" width="417" height="317" rx="10" fill="#CFCBEB" />,
              )}
          </g>
        ))}
      {Object.entries(CIRCLES).map(([name, [x, y]]) => (
        <circle key={name} cx={x} cy={y} r={RADIUS} fill="none" stroke="#514B91" strokeWidth="1.75" />
      ))}
      <g fontFamily="var(--font-math)" fontStyle="italic" fontSize="22" fill="#514B91" textAnchor="middle">
        {Object.entries(NAMES).map(([name, [x, y]]) => (
          <text key={name} x={x} y={y}>
            {name}
          </text>
        ))}
        <text x="24" y="32" fill="#5F667D">
          U
        </text>
      </g>
      <g fontSize="15" fontWeight="600" fill="#20243A" textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {keys.map((key) => (
          <text key={key || 'none'} x={LABELS[key][0]} y={LABELS[key][1]}>
            {regions[key || 'none'].toLocaleString('en-US')}
          </text>
        ))}
      </g>
    </svg>
  )
}
