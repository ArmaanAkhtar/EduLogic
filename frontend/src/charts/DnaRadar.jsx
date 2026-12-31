import { useState } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { AXIS, ChartTip } from './Columns.jsx'

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <ChartTip>
      <p className="font-semibold">{row.axis}</p>
      <p className="tabular-nums">This student: {row.student}</p>
      <p className="tabular-nums">Average: {row.average}</p>
    </ChartTip>
  )
}

function Tick({ x, y, textAnchor, payload }) {
  const words = payload.value.split(' ')
  return (
    <text x={x} y={y} textAnchor={textAnchor} fontSize={13} fill={AXIS.fill}>
      {words.map((word, index) => (
        <tspan key={word} x={x} dy={index === 0 ? 0 : 15}>
          {word}
        </tspan>
      ))}
    </text>
  )
}

export default function DnaRadar({ data }) {
  const [radius, setRadius] = useState(100)
  return (
    <div>
      <div className="h-[300px]" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" onResize={(width) => setRadius(Math.min(112, Math.max(50, width / 2 - 84)))}>
          <RadarChart data={data} outerRadius={radius} cy="54%">
            <PolarGrid stroke="#E0E3EE" />
            <PolarAngleAxis dataKey="axis" tick={<Tick />} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} tickCount={5} />
            <Radar dataKey="average" stroke="#D99A36" strokeWidth={2} fill="none" isAnimationActive={false} />
            <Radar dataKey="student" stroke="#514B91" strokeWidth={2} fill="#514B91" fillOpacity={0.12} dot={{ r: 4, fill: '#514B91', stroke: '#fff', strokeWidth: 2, fillOpacity: 1 }} isAnimationActive={false} />
            <Tooltip content={<Tip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex justify-center gap-6 text-sm">
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-5 bg-primary" /> This student
        </li>
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-5 bg-warning" /> Dataset average
        </li>
      </ul>
    </div>
  )
}
