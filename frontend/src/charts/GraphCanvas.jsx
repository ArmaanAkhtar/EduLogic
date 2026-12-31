import { useMediaQuery } from '../hooks/useMediaQuery.js'

export default function GraphCanvas({ left, right, edges, names, path = [], selected, onVertex, label }) {
  const compact = useMediaQuery('(max-width: 639px)')
  const width = compact ? 340 : 560
  const row = compact ? 78 : 64
  const rows = Math.max(left.length, right.length)
  const height = rows * row + 24
  const position = {}
  left.forEach((vertex, index) => {
    position[vertex] = [compact ? 60 : 150, (compact ? 30 : 44) + index * row + ((rows - left.length) * row) / 2]
  })
  right.forEach((vertex, index) => {
    position[vertex] = [compact ? 280 : 370, (compact ? 30 : 44) + index * row + ((rows - right.length) * row) / 2]
  })

  const onPath = (a, b) =>
    path.some((vertex, index) => index > 0 && ((path[index - 1] === a && vertex === b) || (path[index - 1] === b && vertex === a)))

  const line = ([a, b]) => {
    const [x1, y1] = position[a]
    const [x2, y2] = position[b]
    if (x1 !== x2) return `M${x1} ${y1} L${x2} ${y2}`
    const bend = left.includes(a) ? 58 : -58
    return `M${x1} ${y1} Q${x1 + bend} ${(y1 + y2) / 2} ${x2} ${y2}`
  }

  const vertexNode = (vertex) => {
    const [x, y] = position[vertex]
    const isLeft = left.includes(vertex)
    const isSelected = selected === vertex
    const isOnPath = path.includes(vertex)
    const interactive = Boolean(onVertex)
    return (
      <g
        key={vertex}
        className={interactive ? 'cursor-pointer' : ''}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? `${names[vertex] || vertex}${isSelected ? ', selected' : ''}` : undefined}
        onClick={interactive ? () => onVertex(vertex) : undefined}
        onKeyDown={
          interactive
            ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onVertex(vertex)
                }
              }
            : undefined
        }
      >
        <circle cx={x} cy={y} r="26" fill="transparent" />
        {isLeft ? (
          <circle cx={x} cy={y} r="18" fill={isSelected || isOnPath ? '#514B91' : '#FFFFFF'} stroke="#514B91" strokeWidth="2" />
        ) : (
          <rect x={x - 18} y={y - 18} width="36" height="36" rx="6" fill={isSelected || isOnPath ? '#514B91' : '#EEEDF8'} stroke="#514B91" strokeWidth="2" />
        )}
        <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="600" fill={isSelected || isOnPath ? '#FFFFFF' : '#20243A'}>
          {vertex.length > 3 ? '' : vertex}
        </text>
        <text x={compact ? (isLeft ? 4 : 336) : isLeft ? x - 28 : x + 28} y={compact ? y + 32 : y} textAnchor={isLeft === compact ? 'start' : 'end'} dominantBaseline="central" fontSize="15" fill="#20243A">
          {names[vertex] || vertex}
        </text>
      </g>
    )
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full select-none" role="group" aria-label={label}>
      {edges.map((edge) => (
        <path
          key={edge.join('-')}
          d={line(edge)}
          fill="none"
          stroke={onPath(...edge) ? '#514B91' : '#B9B5DC'}
          strokeWidth={onPath(...edge) ? 4 : 2}
        />
      ))}
      {[...left, ...right].map(vertexNode)}
    </svg>
  )
}
