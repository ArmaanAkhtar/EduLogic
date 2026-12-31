import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProofSheet from '../components/ProofSheet.jsx'
import { ErrorMessage, Loading, MathText, Segmented } from '../components/ui.jsx'
import { useGet } from '../hooks/useApi.js'
import { useDataset } from '../hooks/useDataset.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useStudent } from '../hooks/useStudent.jsx'
import { MODULES } from './lab/modules.js'

const FEATURES = [
  {
    to: '/advisor',
    title: 'Student advisor',
    text: 'Look up a student ID to see GPA, study time and absences beside the dataset average, with a reason for every observation.',
  },
  {
    to: '/logic',
    title: 'Logic engine',
    text: 'Follow each proposition through the rules and see which ones are activated, step by step.',
  },
  {
    to: '/simulator',
    title: 'What-if simulator',
    text: 'Change hypothetical values and see which conditions switch between true and false.',
  },
  {
    to: '/dataset',
    title: 'Dataset explorer',
    text: 'Filter the student records, study their distributions and download what you find.',
  },
]

const STEPS = [
  { title: 'Enter a student ID', text: 'EduLogic retrieves the matching record from the Kaggle dataset.' },
  { title: 'Values become propositions', text: 'GPA, absences, study time and tutoring are each tested against a stated threshold.' },
  { title: 'Rules reach a conclusion', text: 'Activated rules produce the result, and the reasoning is written out beside it.' },
]

function WorkedExample() {
  const { version } = useDataset()
  const { studentId } = useStudent()
  const examples = useGet('/students/examples', version)
  const [choice, setChoice] = useState(null)
  const ids = examples.data?.map((item) => item.student_id) || []
  const id = choice ?? ids[0]
  const report = useGet(id ? `/students/${id}` : null, version)
  const error = examples.error || report.error

  return (
    <div className="panel p-5 sm:p-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg">Worked example</h2>
        {ids.length > 0 && (
          <Segmented
            label="Example student"
            value={id}
            onChange={setChoice}
            options={ids.map((value) => ({ value, label: String(value) }))}
          />
        )}
      </div>
      {error ? (
        <ErrorMessage error={error} onRetry={examples.error ? examples.retry : report.retry} />
      ) : report.data ? (
        <>
          <ProofSheet evaluation={report.data.evaluation} />
          <Link to={`/advisor?id=${id}`} className="link mt-5 inline-block">
            {String(id) === studentId ? 'Return to this student’s analysis' : `Open the full analysis for ${id}`}
          </Link>
        </>
      ) : (
        <Loading label="Loading an example record" />
      )}
    </div>
  )
}

export default function Home() {
  usePageTitle('')
  return (
    <>
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-6">
        <div>
          <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-5xl">
            Understand Your Performance. Improve Your Potential.
          </h1>
          <p className="mt-5 max-w-[52ch] text-lg text-muted">
            EduLogic turns a student record into logical statements, applies clear rules to them and shows the reasoning
            behind every result.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/advisor" className="button button-primary">
              Analyze My Performance
            </Link>
            <Link to="/lab" className="button button-secondary">
              Explore Discrete Math Lab
            </Link>
          </div>
        </div>
        <WorkedExample />
      </section>

      <section className="mt-20">
        <h2 className="text-2xl sm:text-3xl">What you can do</h2>
        <div className="mt-6 grid border-t border-line-strong sm:grid-cols-2 sm:gap-x-12">
          {FEATURES.map((feature) => (
            <div key={feature.to} className="border-b border-line-strong py-6">
              <h3 className="text-lg">
                <Link to={feature.to} className="hover:text-primary hover:underline hover:underline-offset-4">
                  {feature.title}
                </Link>
              </h3>
              <p className="mt-1.5 max-w-[52ch] text-muted">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender font-display font-bold text-primary">
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg leading-9">{step.title}</h3>
                <p className="mt-0.5 text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <div>
          <h2 className="text-2xl sm:text-3xl">The mathematics behind it</h2>
          <p className="mt-4 text-muted">
            The same ideas taught in a Discrete Mathematics course run this application. Filtering students is a set
            operation, a rule is an implication, and looking up an ID is a function.
          </p>
          <Link to="/lab" className="link mt-4 inline-block">
            See all nine modules
          </Link>
        </div>
        <ul className="panel divide-y divide-line px-5 sm:px-6">
          {MODULES.map((module) => (
            <li key={module.path}>
              <Link to={`/lab/${module.path}`} className="group grid items-baseline gap-x-6 py-3 sm:grid-cols-[13rem_1fr]">
                <span className="font-semibold group-hover:text-primary group-hover:underline">{module.title}</span>
                <span className="text-muted">
                  <MathText>{module.sample}</MathText>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
