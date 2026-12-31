import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useDataset } from '../hooks/useDataset.jsx'

const LINKS = [
  { to: '/advisor', label: 'Advisor' },
  { to: '/logic', label: 'Logic engine' },
  { to: '/simulator', label: 'What-if simulator' },
  { to: '/lab', label: 'Math lab' },
  { to: '/dataset', label: 'Dataset' },
]

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/logo.svg" alt="" width="32" height="32" />
      <span className="font-display text-xl font-extrabold tracking-tight">EduLogic</span>
    </span>
  )
}

function DatasetBanner() {
  const { status } = useDataset()
  if (!status || status.mode === 'verified') return null
  const text = {
    preview: `Preview data: ${status.records} of ${status.expected_records.toLocaleString('en-US')} Kaggle records are loaded.`,
    unverified: 'The loaded CSV does not match the published Kaggle dataset.',
    unavailable: 'No dataset is loaded.',
  }[status.mode]
  return (
    <div className="border-b border-[#f0dfc0] bg-warning-soft text-sm text-warning-ink">
      <p className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
        {text}{' '}
        <Link to="/dataset#source" className="font-semibold underline underline-offset-2">
          {status.mode === 'unverified' ? 'See which checks failed' : 'Add the full dataset'}
        </Link>
      </p>
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 font-medium transition-colors ${
      isActive ? 'bg-lavender text-primary' : 'text-muted hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="EduLogic home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="flex flex-col border-t border-line px-3 py-3 lg:hidden">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-muted">Think Better. Study Smarter.</p>
          <p className="mt-4 max-w-xl text-sm text-muted">
            Data:{' '}
            <a className="link" href="https://www.kaggle.com/datasets/rabieelkharoua/students-performance-dataset">
              Students Performance Dataset
            </a>{' '}
            by Rabie El Kharoua, CC BY 4.0. The records are synthetic and do not describe real students.
          </p>
        </div>
        <p className="font-semibold">Created by Armaan Akhtar</p>
      </div>
    </footer>
  )
}

export default function Layout({ children }) {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:m-2 focus:bg-surface focus:p-3">
        Skip to content
      </a>
      <Header />
      <DatasetBanner />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {children}
      </main>
      <Footer />
    </div>
  )
}
