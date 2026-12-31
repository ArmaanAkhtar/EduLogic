import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUp, Check, Download, X } from 'lucide-react'
import Columns from '../charts/Columns.jsx'
import Heatmap from '../charts/Heatmap.jsx'
import { ErrorMessage, Field, Loading, Notice, NumberInput, PageHeader, Panel, Segmented } from '../components/ui.jsx'
import { useGet } from '../hooks/useApi.js'
import { useDataset } from '../hooks/useDataset.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { apiUrl, importDataset } from '../services/api.js'

const count = (value) => value.toLocaleString('en-US')
const MODE_TEXT = {
  verified: 'Verified Kaggle dataset',
  preview: 'Kaggle preview',
  unverified: 'Unverified CSV',
  unavailable: 'No dataset',
}

function ImportForm() {
  const { markImported } = useDataset()
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await importDataset(file)
      markImported()
    } catch (problem) {
      setError(problem)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 border-t border-line pt-5">
      <h3 className="text-base">Add the full dataset</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>
          Sign in to Kaggle and download the{' '}
          <a className="link" href="https://www.kaggle.com/datasets/rabieelkharoua/students-performance-dataset" target="_blank" rel="noreferrer">
            Students Performance Dataset
          </a>
          .
        </li>
        <li>Extract the ZIP. The file inside is named “Student_performance_data _.csv”.</li>
        <li>Choose that file here. It is checked against the counts Kaggle publishes before it is saved.</li>
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept=".csv,text/csv"
          aria-label="Kaggle CSV file"
          className="max-w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-[10px] file:border file:border-solid file:border-line-strong file:bg-surface file:px-4 file:font-semibold"
          onChange={(event) => {
            setFile(event.target.files[0] || null)
            setError(null)
          }}
        />
        <button type="submit" className="button button-primary" disabled={!file || busy}>
          {busy ? 'Checking the file' : 'Import dataset'}
        </button>
      </div>
      {error && (
        <div className="mt-4">
          <ErrorMessage error={{ message: error.message, status: 422 }} />
        </div>
      )}
    </form>
  )
}

function Source({ status }) {
  return (
    <Panel
      id="source"
      title="Data source"
      description="Students Performance Dataset by Rabie El Kharoua, Kaggle, CC BY 4.0"
      action={
        <span className={`rounded-lg px-3 py-1 text-sm font-semibold ${status.mode === 'verified' ? 'bg-success-soft text-success-ink' : 'bg-warning-soft text-warning-ink'}`}>
          {MODE_TEXT[status.mode]}
        </span>
      }
    >
      {status.message && <Notice tone="danger" className="mb-4">{status.message}</Notice>}
      <p className="max-w-[75ch]">
        {status.mode === 'verified' &&
          `All ${count(status.records)} records are loaded, and the file matches every count published on the Kaggle page.`}
        {status.mode === 'preview' &&
          `The app is showing the first ${status.records} records, exactly as they appear in Kaggle's public preview. They are real rows from the dataset, but averages and percentages describe only these ${status.records} records.`}
        {status.mode === 'unverified' && 'The CSV was loaded, but it differs from the published dataset. The failed checks are listed below.'}
        {status.mode === 'unavailable' && 'No usable CSV was found in the data folder.'}
      </p>
      <p className="mt-2 max-w-[75ch] text-sm text-muted">
        The dataset is synthetic. It has no subject marks, weekly history or attendance percentages, so EduLogic does not
        show any. Kaggle describes GPA as running from 2.0 to 4.0, but the recorded values run from 0 to 4.
      </p>
      {status.checks.length > 0 && (
        <details className="mt-4" open={status.mode === 'unverified'}>
          <summary className="w-fit font-semibold">
            {status.checks.filter((check) => check.passed).length} of {status.checks.length} verification checks passed
          </summary>
          <ul className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
            {status.checks.map((check) => (
              <li key={check.name} className="flex items-center gap-2">
                {check.passed ? <Check size={16} className="text-success" aria-label="Passed" /> : <X size={16} className="text-danger" aria-label="Failed" />}
                {check.name}
              </li>
            ))}
          </ul>
        </details>
      )}
      {status.mode !== 'verified' && <ImportForm />}
    </Panel>
  )
}

function Overview({ overview }) {
  const { report, distributions, correlations, summary } = overview
  const stats = [
    ['Student records', count(overview.records)],
    ['Attributes', overview.attributes],
    ['Missing values', count(overview.missing_values)],
    ['Duplicate IDs', count(report.duplicate_ids)],
    ['Rows excluded', count(report.rows_excluded)],
  ]
  return (
    <>
      <dl className="panel grid grid-cols-2 gap-y-5 px-5 py-5 sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <Panel title="Distributions" description={`All ${count(overview.records)} loaded records`}>
        <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
          <Columns title="GPA" data={distributions.gpa} axisLabel="GPA" />
          <Columns title="Absences" data={distributions.absences} axisLabel="Absences" />
          <Columns title="Weekly study time" data={distributions.study} axisLabel="Hours per week" />
          <Columns title="Grade class" data={distributions.grades} axisLabel="Grade class" />
        </div>
        <div className="mt-10 overflow-x-auto">
          <table className="table min-w-[520px]">
            <thead>
              <tr>
                <th scope="col">Column</th>
                {['Mean', 'Median', 'Std. deviation', 'Minimum', 'Maximum'].map((name) => (
                  <th key={name} scope="col" className="!text-right">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.column}>
                  <td className="font-medium">{row.column}</td>
                  {['mean', 'median', 'std', 'min', 'max'].map((key) => (
                    <td key={key} className="text-right">{row[key].toFixed(2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel
        title="Correlation heatmap"
        description="Pearson correlation. StudentID, Gender and Ethnicity are left out because their codes have no order. GradeClass is left out because it is defined by GPA bands."
      >
        <Heatmap columns={correlations.columns} values={correlations.values} />
        <p className="mt-4 text-sm text-muted">Correlation shows that two values move together. It does not show that one causes the other.</p>
      </Panel>
    </>
  )
}

const DEFAULT_FILTERS = {
  search: '',
  grades: [],
  tutoring: null,
  gpa_min: 0,
  gpa_max: 4,
  absences_max: 30,
  study_min: 0,
}
const GRADES = ['A', 'B', 'C', 'D', 'F']

function Records({ version }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sort, setSort] = useState({ sort: 'StudentID', descending: false })
  const [number, setNumber] = useState(1)
  const query = { ...filters, ...sort }
  const { data, error, retry } = useGet('/dataset/records', { ...query, number, size: 10, ...version }, 120)

  const update = (changes) => {
    setFilters((previous) => ({ ...previous, ...changes }))
    setNumber(1)
  }
  const sortBy = (column) => {
    setSort((previous) => ({ sort: column, descending: previous.sort === column ? !previous.descending : false }))
    setNumber(1)
  }
  const toggleGrade = (code) =>
    update({ grades: filters.grades.includes(code) ? filters.grades.filter((item) => item !== code) : [...filters.grades, code] })
  const filtered = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS)

  return (
    <Panel
      title="Student records"
      description={data ? `${count(data.total)} matching record${data.total === 1 ? '' : 's'}` : 'Loading records'}
      action={
        <a
          className={`button button-secondary button-small ${data?.total ? '' : 'pointer-events-none opacity-50'}`}
          href={apiUrl('/dataset/export', query)}
          aria-disabled={!data?.total}
          tabIndex={data?.total ? undefined : -1}
        >
          <Download size={16} aria-hidden="true" />
          Download CSV
        </a>
      }
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <Field label="Student ID contains">
            <input className="control" inputMode="numeric" maxLength={7} value={filters.search} onChange={(event) => update({ search: event.target.value })} />
          </Field>
        </div>
        <Field label="Minimum GPA">
          <NumberInput value={filters.gpa_min} onChange={(value) => update({ gpa_min: value })} min={0} max={4} />
        </Field>
        <Field label="Maximum GPA">
          <NumberInput value={filters.gpa_max} onChange={(value) => update({ gpa_max: value })} min={0} max={4} />
        </Field>
        <Field label="Most absences">
          <NumberInput value={filters.absences_max} onChange={(value) => update({ absences_max: value })} min={0} max={30} integer />
        </Field>
        <Field label="Least study hours">
          <NumberInput value={filters.study_min} onChange={(value) => update({ study_min: value })} min={0} max={20} />
        </Field>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
        <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <legend className="float-left mr-4 text-sm font-semibold">Grade class</legend>
          {GRADES.map((letter, code) => (
            <label key={letter} className="flex min-h-9 items-center gap-1.5">
              <input type="checkbox" checked={filters.grades.includes(code)} onChange={() => toggleGrade(code)} />
              {letter}
            </label>
          ))}
        </fieldset>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Tutoring</span>
          <Segmented
            label="Tutoring"
            value={filters.tutoring}
            onChange={(tutoring) => update({ tutoring })}
            options={[
              { value: null, label: 'Any' },
              { value: true, label: 'Yes' },
              { value: false, label: 'No' },
            ]}
          />
        </div>
        {filtered && (
          <button type="button" className="link text-sm" onClick={() => update(DEFAULT_FILTERS)}>
            Clear filters
          </button>
        )}
      </div>

      {error && <div className="mt-6"><ErrorMessage error={error} onRetry={retry} /></div>}
      {data?.total === 0 && <p className="mt-8 text-muted">No records match these filters. Widen a range or clear the filters.</p>}
      {data?.total > 0 && (
        <>
          <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Student records, scrollable">
            <table className="table text-sm">
              <thead>
                <tr>
                  {data.columns.map((column) => (
                    <th key={column} scope="col" aria-sort={sort.sort === column ? (sort.descending ? 'descending' : 'ascending') : undefined}>
                      <button type="button" className="inline-flex items-center gap-1 font-semibold hover:text-ink" onClick={() => sortBy(column)}>
                        {column}
                        {sort.sort === column && (sort.descending ? <ArrowDown size={14} aria-hidden="true" /> : <ArrowUp size={14} aria-hidden="true" />)}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.StudentID}>
                    {data.columns.map((column) => (
                      <td key={column}>{column === 'GPA' || column === 'StudyTimeWeekly' ? row[column].toFixed(2) : row[column]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav aria-label="Record pages" className="mt-4 flex items-center justify-between gap-4">
            <button type="button" className="button button-secondary button-small" disabled={data.page <= 1} onClick={() => setNumber(data.page - 1)}>
              Previous
            </button>
            <span className="text-sm text-muted tabular-nums">
              Page {data.page} of {count(data.pages)}
            </span>
            <button type="button" className="button button-secondary button-small" disabled={data.page >= data.pages} onClick={() => setNumber(data.page + 1)}>
              Next
            </button>
          </nav>
        </>
      )}
    </Panel>
  )
}

export default function Dataset() {
  usePageTitle('Dataset explorer')
  const { status, error, version } = useDataset()
  const overview = useGet('/dataset/overview', version)
  const { hash } = useLocation()

  useEffect(() => {
    if (hash && status) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, status])

  return (
    <>
      <PageHeader title="Dataset explorer">
        Every number in EduLogic comes from this dataset. Check the source, study the distributions and export the records.
      </PageHeader>
      <div className="grid gap-6">
        {error && <ErrorMessage error={error} />}
        {status && <Source status={status} />}
        {overview.error && !error && <ErrorMessage error={overview.error} onRetry={overview.retry} />}
        {overview.loading && !overview.data && <Loading label="Loading the dataset" />}
        {overview.data && <Overview overview={overview.data} />}
        {overview.data && <Records version={version} />}
      </div>
    </>
  )
}
