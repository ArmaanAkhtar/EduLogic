import { useEffect, useState } from 'react'
import { useGet } from '../hooks/useApi.js'
import { useDataset } from '../hooks/useDataset.jsx'
import { useStudent } from '../hooks/useStudent.jsx'

export default function StudentSearch({ onSelect, showExamples = false, compact = false }) {
  const { studentId, selectStudent, loading } = useStudent()
  const { version } = useDataset()
  const [text, setText] = useState(studentId)
  const [problem, setProblem] = useState('')
  const examples = useGet(showExamples ? '/students/examples' : null, version)

  useEffect(() => setText(studentId), [studentId])

  const choose = (id) => {
    setProblem('')
    if (onSelect) onSelect(id)
    else selectStudent(id)
  }

  const submit = (event) => {
    event.preventDefault()
    const cleaned = text.trim()
    if (!/^\d{1,7}$/.test(cleaned)) {
      setProblem('Enter a student ID as a whole number, for example 1001.')
      return
    }
    choose(cleaned)
  }

  return (
    <div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="student-id" className="mb-1.5 block font-semibold">
          Student ID
        </label>
        <div className={`flex gap-2 ${compact ? '' : 'max-w-md'}`}>
          <input
            id="student-id"
            className="control tabular-nums"
            inputMode="numeric"
            autoComplete="off"
            placeholder="1001"
            value={text}
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? 'student-id-problem' : undefined}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="submit" className="button button-primary shrink-0" disabled={loading}>
            {compact ? 'Load' : 'Analyze'}
          </button>
        </div>
        {problem && (
          <p id="student-id-problem" role="alert" className="mt-2 text-sm text-danger-ink">
            {problem}
          </p>
        )}
      </form>
      {examples.data?.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-muted">Or open one of these records</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {examples.data.map((item) => (
              <li key={item.description}>
                <button
                  type="button"
                  className="button button-secondary button-small !font-medium"
                  onClick={() => choose(String(item.student_id))}
                >
                  <span className="font-semibold tabular-nums">{item.student_id}</span>
                  <span className="text-muted">{item.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
