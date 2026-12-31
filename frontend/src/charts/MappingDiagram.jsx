export default function MappingDiagram({ pairs, inputName, outputName }) {
  const outputs = [...new Set(pairs.map((pair) => pair.output))]
  const rows = Math.max(pairs.length, outputs.length)
  const height = rows * 38 + 52
  const inputY = (index) => 60 + index * 38 + ((rows - pairs.length) * 38) / 2
  const outputY = (index) => 60 + index * 38 + ((rows - outputs.length) * 38) / 2
  return (
    <svg
      viewBox={`0 0 330 ${height}`}
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label={`Mapping: ${pairs.map((pair) => `${pair.input} to ${pair.output}`).join(', ')}`}
    >
      <defs>
        <marker id="mapping-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0.5 L8 4 L0 7.5 Z" fill="#8179C7" />
        </marker>
      </defs>
      <rect x="5" y="34" width="110" height={height - 40} rx="14" fill="#F7F8FC" stroke="#CFD3E1" />
      <rect x="215" y="34" width="110" height={height - 40} rx="14" fill="#F7F8FC" stroke="#CFD3E1" />
      <g fontSize="14" textAnchor="middle" fill="#5F667D">
        <text x="60" y="20">{inputName}</text>
        <text x="270" y="20">{outputName}</text>
      </g>
      {pairs.map((pair, index) => (
        <line
          key={pair.input}
          x1="92"
          y1={inputY(index)}
          x2="236"
          y2={outputY(outputs.indexOf(pair.output))}
          stroke="#8179C7"
          strokeWidth="1.5"
          markerEnd="url(#mapping-arrow)"
        />
      ))}
      <g fontSize="15" fill="#20243A" textAnchor="middle" dominantBaseline="central" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {pairs.map((pair, index) => (
          <text key={pair.input} x="60" y={inputY(index)}>{pair.input}</text>
        ))}
        {outputs.map((output, index) => (
          <text key={output} x="270" y={outputY(index)}>{output}</text>
        ))}
      </g>
    </svg>
  )
}
