import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MathText, Panel, RangeField, Segmented } from '../../components/ui.jsx'

const Line = ({ children }) => (
  <p className="mt-2 text-lg [overflow-wrap:anywhere]"><MathText>{children}</MathText></p>
)

function Staircase({ size }) {
  const cell = 26
  const width = (size + 2) * cell
  const height = (size + 1) * cell
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-sm" role="img" aria-label={`Two staircases of ${size} steps form a rectangle of ${size} by ${size + 1}`}>
      {Array.from({ length: size }, (_, row) =>
        Array.from({ length: size + 1 }, (_, column) => (
          <rect
            key={`${row}-${column}`}
            x={column * cell + cell / 2}
            y={row * cell + cell / 2}
            width={cell - 3}
            height={cell - 3}
            rx="4"
            fill={column <= row ? '#514B91' : '#D5D1EE'}
          />
        )),
      )}
    </svg>
  )
}

function SumProof() {
  const [stage, setStage] = useState(0)
  const [k, setK] = useState(5)
  const sum = (n) => (n * (n + 1)) / 2
  const stages = [
    {
      name: 'Base case',
      body: (
        <>
          <p>Show that the statement holds for the first value, n = 1.</p>
          <Line>Left side: 1</Line>
          <Line>Right side: 1(1 + 1) ÷ 2 = 1</Line>
          <p className="mt-3">Both sides are equal, so S(1) is true.</p>
        </>
      ),
    },
    {
      name: 'Induction hypothesis',
      body: (
        <>
          <p>Assume the statement holds for some positive integer k. This is an assumption about one value, not about every value.</p>
          <Line>1 + 2 + … + k = k(k + 1) ÷ 2</Line>
          <p className="mt-3 text-muted">With k = {k}: the sum is {k}({k + 1}) ÷ 2 = {sum(k)}.</p>
        </>
      ),
    },
    {
      name: 'Inductive step',
      body: (
        <>
          <p>Use the assumption to prove the statement for k + 1. Add the next number to both sides.</p>
          <Line>1 + 2 + … + k + (k + 1)</Line>
          <Line>= k(k + 1) ÷ 2 + (k + 1)</Line>
          <Line>= (k(k + 1) + 2(k + 1)) ÷ 2</Line>
          <Line>= (k + 1)(k + 2) ÷ 2</Line>
          <p className="mt-3">This is the original formula with k + 1 in place of n.</p>
          <p className="mt-1 text-muted">With k = {k}: {sum(k)} + {k + 1} = {sum(k + 1)}, and ({k + 1})({k + 2}) ÷ 2 = {((k + 1) * (k + 2)) / 2}.</p>
        </>
      ),
    },
    {
      name: 'Conclusion',
      body: (
        <>
          <p>S(1) is true, and S(k) always leads to S(k + 1). By mathematical induction:</p>
          <Line>1 + 2 + 3 + … + n = n(n + 1) ÷ 2</Line>
          <p className="mt-3">holds for every positive integer n. Like a row of dominoes, the first one falls and each one pushes the next.</p>
        </>
      ),
    },
  ]

  return (
    <>
      <Panel title="Statement to prove">
        <p className="text-xl"><MathText>S(n): 1 + 2 + 3 + … + n = n(n + 1) ÷ 2</MathText></p>
        <div className="mt-6 grid items-center gap-8 md:grid-cols-2">
          <div>
            <RangeField label="Try a value for k" value={k} onChange={setK} min={1} max={12} step={1} integer />
            <p className="mt-4">
              The dark squares are 1 + 2 + … + {k} = <strong>{sum(k)}</strong>. Two copies fill a rectangle of {k} by {k + 1}, which has{' '}
              {k * (k + 1)} squares. Half of that is {sum(k)}.
            </p>
          </div>
          <Staircase size={k} />
        </div>
      </Panel>
      <Panel title="The proof">
        <ol className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {stages.map((item, index) => (
            <li key={item.name}>
              <button
                type="button"
                aria-current={index === stage ? 'step' : undefined}
                onClick={() => setStage(index)}
                className={`h-full w-full border-t-4 pb-1 pt-2 text-left font-semibold ${index <= stage ? 'border-primary' : 'border-line-strong text-muted'} ${index === stage ? 'text-primary' : ''}`}
              >
                {index + 1}. {item.name}
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-6 min-h-60" aria-live="polite">{stages[stage].body}</div>
        <div className="mt-4 flex gap-3">
          <button type="button" className="button button-secondary" disabled={stage === 0} onClick={() => setStage(stage - 1)}>Previous step</button>
          <button type="button" className="button button-primary" disabled={stage === stages.length - 1} onClick={() => setStage(stage + 1)}>Next step</button>
        </div>
      </Panel>
    </>
  )
}

const POINTS = [[150, 30], [264, 113], [221, 247], [79, 247], [36, 113]]
const ORDER = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3], [2, 4], [3, 0], [4, 1]]

function Handshaking() {
  const [count, setCount] = useState(4)
  const edges = ORDER.slice(0, count)
  const degree = POINTS.map((_, index) => edges.filter((edge) => edge.includes(index)).length)
  const total = degree.reduce((sum, value) => sum + value, 0)
  const odd = degree.filter((value) => value % 2).length
  return (
    <>
      <Panel title="Statement to prove" description="In a group of students, count how many hands each person shook. The total is always twice the number of handshakes.">
        <p className="text-xl"><MathText>Σ deg(v) = 2|E|</MathText></p>
        <div className="mt-5 grid items-center gap-8 md:grid-cols-2">
          <svg viewBox="0 0 300 280" className="mx-auto w-full max-w-xs" role="img" aria-label={`Graph with 5 vertices and ${count} edges`}>
            {edges.map(([a, b], index) => (
              <line key={`${a}${b}`} x1={POINTS[a][0]} y1={POINTS[a][1]} x2={POINTS[b][0]} y2={POINTS[b][1]} stroke={index === count - 1 ? '#D99A36' : '#8179C7'} strokeWidth={index === count - 1 ? 4 : 2} />
            ))}
            {POINTS.map(([x, y], index) => (
              <g key={index}>
                <circle cx={x} cy={y} r="19" fill="#514B91" stroke="#fff" strokeWidth="2" />
                <text x={x} y={y} fill="#fff" fontSize="15" fontWeight="700" textAnchor="middle" dominantBaseline="central">{degree[index]}</text>
              </g>
            ))}
          </svg>
          <div aria-live="polite">
            <p>Each vertex shows its degree.</p>
            <p className="mt-3 text-lg tabular-nums">{degree.join(' + ')} = <strong>{total}</strong></p>
            <p className="text-lg tabular-nums">2 × {count} = <strong>{2 * count}</strong></p>
            <p className="mt-3 text-muted">
              {count > 0 ? 'The highlighted edge was added last. It raised two degrees by one, so the total rose by two.' : 'With no edges, every degree is 0.'} There are {odd} vertices of odd degree, always an even number.
            </p>
            <div className="mt-5 flex gap-3">
              <button type="button" className="button button-primary" disabled={count === ORDER.length} onClick={() => setCount(count + 1)}>Add an edge</button>
              <button type="button" className="button button-secondary" disabled={count === 0} onClick={() => setCount(count - 1)}>Remove an edge</button>
            </div>
          </div>
        </div>
      </Panel>
      <Panel title="Proof by induction on the number of edges">
        <ol className="grid max-w-[75ch] gap-4">
          <li><strong>Base case.</strong> A graph with 0 edges has only degrees of 0, so the sum is 0 = 2 × 0.</li>
          <li><strong>Induction hypothesis.</strong> Assume that every graph with k edges has a degree sum of 2k.</li>
          <li><strong>Inductive step.</strong> Take a graph with k + 1 edges and remove one. The rest has k edges, so its degree sum is 2k. Putting the edge back adds 1 to the degree of each of its two ends, giving 2k + 2 = 2(k + 1).</li>
          <li><strong>Conclusion.</strong> The degree sum is 2|E| for every finite graph. It follows that the number of vertices of odd degree is even.</li>
        </ol>
        <p className="mt-5"><Link to="/lab/graphs" className="link">See it in the graph module</Link></p>
      </Panel>
    </>
  )
}

export default function Induction() {
  const [proof, setProof] = useState('sum')
  return (
    <>
      <div>
        <Segmented label="Proof" value={proof} onChange={setProof} options={[{ value: 'sum', label: 'Sum of the first n integers' }, { value: 'handshaking', label: 'Handshaking Lemma' }]} />
      </div>
      {proof === 'sum' ? <SumProof /> : <Handshaking />}
    </>
  )
}
