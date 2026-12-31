import StudentSearch from './StudentSearch.jsx'
import { ErrorMessage } from './ui.jsx'
import { useStudent } from '../hooks/useStudent.jsx'

export const EXAMPLE_VALUES = { gpa: 2.2, study: 6, absences: 15, tutoring: false }

export function valuesFromReport(report) {
  return report ? report.evaluation.values : EXAMPLE_VALUES
}

export default function ValueSource() {
  const { report, error, retry } = useStudent()
  return (
    <div>
      <StudentSearch compact />
      <p className="mt-2 text-sm text-muted">
        {report
          ? `Values loaded from record ${report.profile.student_id}.`
          : 'No student is loaded. The values shown are an example, not a record.'}
      </p>
      {error && (
        <div className="mt-3">
          <ErrorMessage error={error} onRetry={retry} />
        </div>
      )}
    </div>
  )
}
