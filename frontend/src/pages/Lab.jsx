import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { MathText, PageHeader } from '../components/ui.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { MODULES } from './lab/modules.js'
import Conditionals from './lab/Conditionals.jsx'
import Functions from './lab/Functions.jsx'
import Graphs from './lab/Graphs.jsx'
import Induction from './lab/Induction.jsx'
import Inference from './lab/Inference.jsx'
import Propositions from './lab/Propositions.jsx'
import Sequences from './lab/Sequences.jsx'
import Sets from './lab/Sets.jsx'
import TruthTables from './lab/TruthTables.jsx'
import NotFound from './NotFound.jsx'

const VIEWS = {
  sets: Sets,
  propositions: Propositions,
  'truth-tables': TruthTables,
  conditionals: Conditionals,
  inference: Inference,
  functions: Functions,
  sequences: Sequences,
  induction: Induction,
  graphs: Graphs,
}

function LabIndex() {
  return (
    <>
      <PageHeader title="Discrete Mathematics Lab">
        Nine modules, each with something to change and a worked explanation of the result.
      </PageHeader>
      <ul className="panel divide-y divide-line px-5 sm:px-6">
        {MODULES.map((module) => (
          <li key={module.path}>
            <Link to={`/lab/${module.path}`} className="group grid items-center gap-x-8 gap-y-1 py-4 md:grid-cols-[1fr_13rem]">
              <span>
                <span className="block font-display text-lg font-bold group-hover:text-primary">{module.title}</span>
                <span className="text-muted">{module.summary}</span>
              </span>
              <MathText className="text-primary">{module.sample}</MathText>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function Lab() {
  const { module: path } = useParams()
  const navigate = useNavigate()
  const module = MODULES.find((item) => item.path === path)
  usePageTitle(module ? module.title : 'Math lab')

  if (!path) return <LabIndex />
  if (!module) return <NotFound />
  const View = VIEWS[path]
  const index = MODULES.indexOf(module)
  const next = MODULES[index + 1]

  return (
    <div className="grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
      <aside>
        <label className="block lg:hidden">
          <span className="mb-1.5 block text-sm font-semibold">Lab module</span>
          <select className="control" value={path} onChange={(event) => navigate(`/lab/${event.target.value}`)}>
            {MODULES.map((item) => (
              <option key={item.path} value={item.path}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <nav aria-label="Lab modules" className="sticky top-24 hidden lg:block">
          <Link to="/lab" className="mb-2 block px-3 font-display font-bold hover:text-primary">
            Math lab
          </Link>
          {MODULES.map((item) => (
            <NavLink
              key={item.path}
              to={`/lab/${item.path}`}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 ${isActive ? 'bg-lavender font-semibold text-primary' : 'text-muted hover:text-ink'}`
              }
            >
              {item.title}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <PageHeader title={module.title}>{module.summary}</PageHeader>
        <div className="grid min-w-0 gap-6">
          <View />
        </div>
        {next && (
          <p className="mt-8 text-right">
            <Link to={`/lab/${next.path}`} className="link">
              Next module: {next.title}
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
