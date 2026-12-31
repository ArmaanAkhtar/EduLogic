import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Columns, { inBucket } from '../charts/Columns.jsx'
import ComparisonStrips from '../charts/ComparisonStrips.jsx'
import DnaRadar from '../charts/DnaRadar.jsx'
import ProofSheet from '../components/ProofSheet.jsx'
import Recommendations from '../components/Recommendations.jsx'
import StudentSearch from '../components/StudentSearch.jsx'
import { ErrorMessage, Loading, Notice, PageHeader, Panel } from '../components/ui.jsx'
import { useGet } from '../hooks/useApi.js'
import { useDataset } from '../hooks/useDataset.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useStudent } from '../hooks/useStudent.jsx'

const INSIGHT_MARKS = { good: 'bg-success', attention: 'bg-warning', neutral: 'bg-line-strong' }
const INSIGHT_WORDS = { good: 'Favourable', attention: 'Needs attention', neutral: 'For context' }

function Profile({ profile, conclusion }) {
  const activities = Object.entries(profile.activities)
    .filter(([, joined]) => joined)
    .map(([name]) => name)
  const facts = [
    ['GPA', profile.gpa.toFixed(2), 'out of 4.00'],
    ['Grade class', profile.grade_letter, `Code ${profile.grade_class}, ${profile.grade_band}`],
    ['Weekly study time', `${profile.study_time.toFixed(2)} h`, 'hours per week'],
    ['Absences', profile.absences, 'recorded in the school year'],
    ['Tutoring', profile.tutoring ? 'Yes' : 'No', `Tutoring = ${Number(profile.tutoring)}`],
    ['Parental support', profile.parental_support_label, `Level ${profile.parental_support} of 4`],
    [
      'Extracurricular',
      profile.activities.Extracurricular ? 'Yes' : 'No',
      activities.length ? `Joined: ${activities.join(', ')}` : 'No activities recorded',
    ],
  ]
  return (
    <section className="panel overflow-hidden" aria-label="Academic profile">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
        <div>
          <p className="text-sm text-muted">Student ID</p>
          <h2 className="text-3xl">{profile.student_id}</h2>
        </div>
        <span
          className={`rounded-lg px-3 py-1.5 font-semibold ${
            conclusion.met ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink'
          }`}
        >
          {conclusion.title}
        </span>
      </div>
      <dl className="-mb-px -mr-px grid grid-cols-2 md:grid-cols-4">
        {facts.map(([label, value, note], index) => (
          <div
            key={label}
            className={`border-b border-r border-line px-5 py-4 sm:px-6 ${index === facts.length - 1 ? 'col-span-2' : ''}`}
          >
            <dt className="text-sm text-muted">{label}</dt>
            <dd>
              <span className="mt-0.5 block font-display text-xl font-bold">{value}</span>
              <span className="block text-sm text-muted">{note}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Results({ report }) {
  const { version } = useDataset()
  const overview = useGet('/dataset/overview', version)
  const { profile, evaluation } = report
  const charts = overview.data?.distributions
  const population = `Compared with all ${report.population.toLocaleString('en-US')} loaded records, including this student.`

  return (
    <div className="mt-8 grid gap-6">
      <Profile profile={profile} conclusion={evaluation.conclusion} />
      {profile.grade_note && <Notice>{profile.grade_note}</Notice>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Academic DNA" description="Five recorded characteristics, each scaled from 0 to 100. This is not a personality test.">
          <DnaRadar data={report.dna} />
          <details className="mt-5 text-sm">
            <summary className="w-fit text-muted hover:text-ink">How each score is calculated</summary>
            <div className="overflow-x-auto">
              <table className="table mt-2">
                <thead>
                  <tr>
                    <th scope="col">Characteristic</th>
                    <th scope="col">Formula</th>
                    <th scope="col" className="!text-right">Student</th>
                    <th scope="col" className="!text-right">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {report.dna.map((row) => (
                    <tr key={row.axis}>
                      <td>{row.axis}</td>
                      <td className="text-muted">{row.formula}</td>
                      <td className="text-right">{row.student}</td>
                      <td className="text-right">{row.average}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Panel>
        <Panel title="Student and dataset average" description={population}>
          <ComparisonStrips items={report.comparisons} />
        </Panel>
      </div>

      <Panel title="Academic insights" description={population}>
        <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          {report.insights.map((item) => (
            <li key={item.text} className="flex gap-3">
              <span className={`mt-1 w-1 shrink-0 rounded ${INSIGHT_MARKS[item.tone]}`} aria-hidden="true" />
              <div>
                <p className="font-semibold">{item.text}</p>
                <p className="text-sm text-muted">
                  {INSIGHT_WORDS[item.tone]}: {item.evidence}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
          These are comparisons, not causes. A pattern in the dataset does not show that changing one value will change
          another.
        </p>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="How the result was reached"
          action={
            <Link to="/logic" className="link text-sm">
              Open in logic engine
            </Link>
          }
        >
          <ProofSheet evaluation={evaluation} />
        </Panel>
        <Panel
          title="Recommendations"
          action={
            <Link to="/simulator" className="link text-sm">
              Try changes
            </Link>
          }
        >
          <Recommendations items={evaluation.recommendations} />
        </Panel>
      </div>

      <Panel title="Where this student sits in the dataset" description={population}>
        {overview.error && <ErrorMessage error={overview.error} onRetry={overview.retry} />}
        {!charts && !overview.error && <Loading label="Loading distributions" />}
        {charts && (
          <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
            <Columns title="GPA" data={charts.gpa} axisLabel="GPA" highlightLabel="This student's group" isHighlighted={(row) => inBucket(row, profile.gpa)} />
            <Columns title="Weekly study time" data={charts.study} axisLabel="Hours per week" highlightLabel="This student's group" isHighlighted={(row) => inBucket(row, profile.study_time)} />
            <Columns title="Absences" data={charts.absences} axisLabel="Absences" highlightLabel="This student's group" isHighlighted={(row) => inBucket(row, profile.absences)} />
            <Columns title="Grade class" data={charts.grades} axisLabel="Grade class" highlightLabel="This student's grade" isHighlighted={(row) => row.code === profile.grade_class} />
          </div>
        )}
      </Panel>
    </div>
  )
}

export default function Advisor() {
  usePageTitle('Student advisor')
  const { studentId, selectStudent, report, loading, error, retry } = useStudent()
  const [params, setParams] = useSearchParams()
  const requested = params.get('id')

  useEffect(() => {
    if (requested && requested !== studentId) selectStudent(requested)
    else if (!requested && studentId) setParams({ id: studentId }, { replace: true })
  }, [requested, studentId, selectStudent, setParams])

  return (
    <>
      <PageHeader title="Student advisor">
        Enter a StudentID from the dataset to see the record, how it compares and what the rules conclude.
      </PageHeader>
      <Panel>
        <StudentSearch showExamples onSelect={(id) => setParams({ id })} />
      </Panel>
      {error && (
        <div className="mt-6">
          <ErrorMessage error={error} onRetry={retry} />
        </div>
      )}
      {!error && loading && !report && <Loading label="Finding the student record" />}
      {report && <Results report={report} />}
    </>
  )
}
