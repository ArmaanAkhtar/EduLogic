import { useState } from 'react'
import GraphCanvas from '../../charts/GraphCanvas.jsx'
import { ErrorMessage, Field, Loading, MathText, Notice, Panel, Segmented } from '../../components/ui.jsx'
import { useGet } from '../../hooks/useApi.js'
import { useDataset } from '../../hooks/useDataset.jsx'
import { adjacencyMatrix, bipartition, components, degrees, incidenceMatrix, shortestPath, toggleEdge } from '../../lib/graph.js'

const STUDENTS = ['S1', 'S2', 'S3', 'S4']
const COURSES = ['C1', 'C2', 'C3', 'C4']
const NAMES = {
  S1: 'Student 1', S2: 'Student 2', S3: 'Student 3', S4: 'Student 4',
  C1: 'Discrete Mathematics', C2: 'Programming', C3: 'Calculus', C4: 'Databases',
}
const START = [['S1', 'C1'], ['S1', 'C2'], ['S2', 'C1'], ['S2', 'C3'], ['S3', 'C2'], ['S3', 'C4'], ['S4', 'C3']]
const PRESETS = [
  { label: 'Starting graph', edges: START },
  { label: 'Disconnected', edges: [['S1', 'C1'], ['S1', 'C2'], ['S2', 'C1'], ['S3', 'C3'], ['S4', 'C4'], ['S4', 'C3']] },
  { label: 'Not bipartite', edges: [...START, ['S1', 'S2']] },
]

function Matrix({ rows, columns, values, onCell, label }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="border-collapse text-center tabular-nums">
        <thead>
          <tr>
            <td />
            {columns.map((name) => <th key={name} scope="col" className="whitespace-nowrap px-1.5 py-1 text-sm font-medium text-muted">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {values.map((row, i) => (
            <tr key={rows[i]}>
              <th scope="row" className="sticky left-0 whitespace-nowrap bg-surface py-0.5 pr-2 text-left text-sm font-medium text-muted">{rows[i]}</th>
              {row.map((value, j) => {
                const style = `h-9 w-full min-w-9 rounded ${value ? 'bg-primary font-bold text-white' : 'bg-canvas text-muted'}`
                return (
                  <td key={j} className="p-0.5">
                    {onCell && i !== j ? (
                      <button type="button" className={`${style} hover:outline-2 hover:outline-secondary`} aria-label={`${rows[i]} and ${columns[j]}: ${value ? 'edge' : 'no edge'}`} onClick={() => onCell(rows[i], columns[j])}>{value}</button>
                    ) : (
                      <span className={`${style} flex items-center justify-center`}>{value}</span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Analysis({ left, right, names, edges, setEdges, selected, onVertex, canvasLabel }) {
  const vertices = [...left, ...right]
  const [start, setStart] = useState(left[0])
  const [end, setEnd] = useState(right.at(-1))
  const path = shortestPath(vertices, edges, start, end)
  const groups = components(vertices, edges)
  const parts = bipartition(vertices, edges)
  const degree = degrees(vertices, edges)
  const total = Object.values(degree).reduce((sum, value) => sum + value, 0)
  const name = (vertex) => names[vertex] || vertex
  const list = (items) => items.map(name).join(', ')

  return (
    <>
      <Panel title="Graph" description={onVertex ? 'Select two vertices to add or remove the edge between them.' : 'Edges come from the dataset, so they cannot be edited.'}>
        <GraphCanvas left={left} right={right} edges={edges} names={names} path={path || []} selected={selected} onVertex={onVertex} label={canvasLabel} />
        {onVertex && (
          <>
            <p className="mt-2 min-h-6 text-sm text-muted" aria-live="polite">
              {selected ? `${name(selected)} is selected. Choose a second vertex.` : 'Nothing is selected.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button key={preset.label} type="button" className="button button-secondary button-small" onClick={() => setEdges(preset.edges)}>{preset.label}</button>
              ))}
            </div>
          </>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Vertices, edges and degree">
          <p><MathText>|V|</MathText> = {vertices.length} and <MathText>|E|</MathText> = {edges.length}</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 text-sm">
            {vertices.map((vertex) => (
              <li key={vertex} className="flex justify-between gap-2 border-b border-line py-1.5">
                <span>{name(vertex)}</span>
                <span className="font-semibold tabular-nums">{degree[vertex]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">The degrees add up to {total}, which is 2 × {edges.length}. This is the Handshaking Lemma.</p>
        </Panel>
        <Panel title="Path">
          <div className="grid grid-cols-2 gap-4">
            {[['From', start, setStart], ['To', end, setEnd]].map(([label, value, onChange]) => (
              <Field key={label} label={label}>
                <select className="control" value={value} onChange={(event) => onChange(event.target.value)}>
                  {vertices.map((vertex) => <option key={vertex} value={vertex}>{name(vertex)}</option>)}
                </select>
              </Field>
            ))}
          </div>
          <div className="mt-4" aria-live="polite">
            {path ? (
              <>
                <p className="font-semibold">{path.map(name).join(' – ')}</p>
                <p className="mt-1 text-sm text-muted">A shortest path, with {path.length - 1} edge{path.length === 2 ? '' : 's'}. It is highlighted in the graph.</p>
              </>
            ) : (
              <p>There is no path between these vertices. They are in different components.</p>
            )}
          </div>
        </Panel>
        <Panel title={groups.length === 1 ? 'Connected' : 'Not connected'}>
          {groups.length === 1 ? (
            <p>There is a path between every pair of vertices.</p>
          ) : (
            <>
              <p>The graph has {groups.length} connected components:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">{groups.map((group) => <li key={group[0]}>{list(group)}</li>)}</ul>
            </>
          )}
        </Panel>
        <Panel title={parts.bipartite ? 'Bipartite' : 'Not bipartite'}>
          {parts.bipartite ? (
            <>
              <p>The vertices split into two groups, and every edge joins one group to the other.</p>
              <p className="mt-2 text-sm text-muted">Group 1: {list(parts.left)}</p>
              <p className="mt-1 text-sm text-muted">Group 2: {list(parts.right) || 'none'}</p>
            </>
          ) : (
            <p>{name(parts.conflict[0])} and {name(parts.conflict[1])} are joined, but both would have to be in the same group. This means the graph contains a cycle of odd length.</p>
          )}
        </Panel>
      </div>

      <Panel title="Adjacency matrix" description={`A 1 means the two vertices share an edge. The matrix is symmetric.${onVertex ? ' Select a cell to change the graph.' : ''}`}>
        <Matrix label="Adjacency matrix" rows={vertices} columns={vertices} values={adjacencyMatrix(vertices, edges)} onCell={setEdges ? (a, b) => setEdges(toggleEdge(edges, a, b)) : undefined} />
      </Panel>
      <Panel title="Incidence matrix" description="Rows are vertices and columns are edges. Every column adds up to 2, because an edge has two ends.">
        {edges.length ? (
          <Matrix label="Incidence matrix" rows={vertices} columns={edges.map((_, index) => `e${index + 1}`)} values={incidenceMatrix(vertices, edges)} />
        ) : (
          <p className="text-muted">The graph has no edges yet, so the matrix has no columns.</p>
        )}
      </Panel>
    </>
  )
}

function CourseGraph() {
  const [edges, setEdges] = useState(START)
  const [selected, setSelected] = useState(null)
  const pick = (vertex) => {
    if (!selected) setSelected(vertex)
    else {
      setEdges((previous) => toggleEdge(previous, selected, vertex))
      setSelected(null)
    }
  }
  return (
    <>
      <Notice tone="warning">Illustrative example. The dataset has no course enrolments, so these students, courses and edges are made up for teaching.</Notice>
      <Analysis left={STUDENTS} right={COURSES} names={NAMES} edges={edges} setEdges={setEdges} selected={selected} onVertex={pick} canvasLabel="Student and course graph" />
    </>
  )
}

function ActivityGraph() {
  const { version } = useDataset()
  const { data, error, retry } = useGet('/lab/activity-graph', { limit: 5, ...version })
  if (error) return <ErrorMessage error={error} onRetry={retry} />
  if (!data) return <Loading label="Reading activity records" />
  return (
    <>
      <Notice tone="success">Actual dataset relationship. An edge means the student&rsquo;s record has a 1 in that activity column. These are the first {data.students.length} students who take part in any activity.</Notice>
      <Analysis left={data.students} right={data.activities} names={{}} edges={data.edges} canvasLabel="Student and activity graph from the dataset" />
    </>
  )
}

export default function Graphs() {
  const [source, setSource] = useState('courses')
  return (
    <>
      <div>
        <Segmented label="Graph" value={source} onChange={setSource} options={[{ value: 'courses', label: 'Students and courses' }, { value: 'activities', label: 'Students and activities' }]} />
      </div>
      {source === 'courses' ? <CourseGraph /> : <ActivityGraph />}
    </>
  )
}
