import { useEffect, useId, useState } from 'react'
import { AlertCircle, Check, Info, X } from 'lucide-react'

export function PageHeader({ title, children }) {
  return (
    <header className="mb-8 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-3 text-lg text-muted">{children}</p>
    </header>
  )
}

export function Panel({ title, description, action, children, className = '', id }) {
  return (
    <section id={id} className={`panel min-w-0 p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 className="text-lg">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

const NOTICE_STYLES = {
  info: 'bg-lavender text-ink',
  warning: 'bg-warning-soft text-warning-ink',
  danger: 'bg-danger-soft text-danger-ink',
  success: 'bg-success-soft text-success-ink',
}

export function Notice({ tone = 'info', children, className = '' }) {
  const Icon = tone === 'success' ? Check : tone === 'info' ? Info : AlertCircle
  return (
    <div className={`flex gap-2.5 rounded-[10px] px-4 py-3 text-sm ${NOTICE_STYLES[tone]} ${className}`}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function Loading({ label = 'Loading' }) {
  return (
    <p role="status" className="py-16 text-center text-muted">
      {label}
    </p>
  )
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert">
      <Notice tone="danger">
        <p>{error.message}</p>
        {onRetry && error.status !== 404 && error.status !== 422 && (
          <button type="button" className="mt-1 font-semibold underline underline-offset-2" onClick={onRetry}>
            Try again
          </button>
        )}
      </Notice>
    </div>
  )
}

export function TruthBadge({ value }) {
  const Icon = value ? Check : X
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-semibold ${
        value ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink'
      }`}
    >
      <Icon size={14} strokeWidth={2.75} aria-hidden="true" />
      {value ? 'True' : 'False'}
    </span>
  )
}

export function MathText({ children, className = '' }) {
  const parts = String(children).split(/((?<![A-Za-z])[A-Za-z](?![A-Za-z])|_\{[^}]+\}|\^\{[^}]+\})/)
  return (
    <span className={`math ${className}`}>
      {parts.map((part, index) => {
        if (index % 2 === 0) return part
        if (part.startsWith('_')) return <sub key={index}>{part.slice(2, -1)}</sub>
        if (part.startsWith('^')) return <sup key={index}>{part.slice(2, -1)}</sup>
        return <i key={index}>{part}</i>
      })}
    </span>
  )
}

export function Segmented({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-[10px] bg-[#eceef6] p-1">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-9 rounded-[7px] px-3 text-sm font-semibold transition-colors ${
            option.value === value ? 'bg-surface text-primary shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function NumberInput({ value, onChange, min, max, integer = false, decimals = 2, className = '', ...rest }) {
  const shown = integer ? String(value) : String(Number(value.toFixed(decimals)))
  const [draft, setDraft] = useState(shown)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setDraft(shown)
  }, [shown, editing])

  const handle = (text) => {
    setDraft(text)
    const parsed = Number(text)
    if (text.trim() === '' || !Number.isFinite(parsed)) return
    if (parsed < min || parsed > max || (integer && !Number.isInteger(parsed))) return
    onChange(parsed)
  }

  const finish = () => {
    setEditing(false)
    const parsed = Number(draft)
    if (draft === shown || draft.trim() === '' || !Number.isFinite(parsed)) return
    const limited = clamp(parsed, min, max)
    onChange(integer ? Math.round(limited) : limited)
  }

  return (
    <input
      {...rest}
      type="text"
      inputMode={min < 0 ? 'text' : integer ? 'numeric' : 'decimal'}
      className={`control tabular-nums ${className}`}
      value={draft}
      onFocus={() => setEditing(true)}
      onChange={(event) => handle(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
    />
  )
}

export function RangeField({ label, value, onChange, min, max, step, unit = '', integer = false, hint }) {
  const id = useId()
  const fill = `${((clamp(value, min, max) - min) / (max - min)) * 100}%`
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="pb-1 font-semibold">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <NumberInput
            aria-label={`${label}, exact value`}
            className="!h-10 !w-20 text-right"
            value={value}
            onChange={onChange}
            min={min}
            max={max}
            integer={integer}
          />
          {unit && <span className="text-sm text-muted">{unit}</span>}
        </div>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-1"
        style={{ '--fill': fill }}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="flex justify-between text-sm text-muted tabular-nums">
        <span>{min}</span>
        {hint && <span>{hint}</span>}
        <span>{max}</span>
      </div>
    </div>
  )
}

export function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="font-semibold">{label}</span>
      <Segmented
        label={label}
        value={checked}
        onChange={onChange}
        options={[
          { value: false, label: 'No' },
          { value: true, label: 'Yes' },
        ]}
      />
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  )
}
