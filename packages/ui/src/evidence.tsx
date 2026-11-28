import { useId } from 'react'
import type { ReactNode } from 'react'

export interface MetricProps {
  label: string
  value: ReactNode
  unit?: string
  context?: ReactNode
}

export function Metric({ label, value, unit, context }: MetricProps) {
  return (
    <dl className="lab-metric">
      <dt>{label}</dt>
      <dd className="lab-metric__value">{value}{unit && <> <small>{unit}</small></>}</dd>
      {context != null && <dd className="lab-evidence-note">{context}</dd>}
    </dl>
  )
}

export interface MetricComparisonProps {
  label: string
  baseline: { label: string; value: ReactNode }
  current: { label: string; value: ReactNode }
  change: string
  direction?: 'increase' | 'decrease' | 'stable'
}

const directions = { increase: 'Aumento', decrease: 'Disminución', stable: 'Sin cambio' }

export function MetricComparison({ label, baseline, current, change, direction = 'stable' }: MetricComparisonProps) {
  const id = useId()

  return (
    <figure className="lab-evidence" aria-labelledby={id}>
      <figcaption id={id} className="lab-evidence-title">{label}</figcaption>
      <div className="lab-comparison">
        <Metric {...baseline} />
        <Metric {...current} />
      </div>
      <p className="lab-comparison__change">{directions[direction]} · {change}</p>
    </figure>
  )
}

export interface DataSourceProps {
  title: string
  publisher: string
  href?: string
  license?: string
  description?: string
}

export function DataSource({ title, publisher, href, license, description }: DataSourceProps) {
  return (
    <dl className="lab-evidence lab-source">
      <div><dt>Fuente</dt><dd>{href ? <a href={href}>{title}</a> : title}</dd></div>
      <div><dt>Responsable</dt><dd>{publisher}</dd></div>
      {license && <div><dt>Licencia</dt><dd>{license}</dd></div>}
      {description && <div><dt>Alcance</dt><dd>{description}</dd></div>}
    </dl>
  )
}

export interface DataFreshnessProps {
  status: 'current' | 'stale' | 'unknown'
  updated?: { dateTime: string; label: string }
  note?: string
}

const statusLabels = { current: 'Actualizado', stale: 'Requiere actualización', unknown: 'Vigencia desconocida' }

export function DataFreshness({ status, updated, note }: DataFreshnessProps) {
  return (
    <div className="lab-freshness" data-status={status}>
      <strong>{statusLabels[status]}</strong>
      {updated && <span>Último corte: <time dateTime={updated.dateTime}>{updated.label}</time></span>}
      {note && <span className="lab-evidence-note">{note}</span>}
    </div>
  )
}

export interface MethodologyProps {
  title: string
  summary?: string
  children: ReactNode
  defaultOpen?: boolean
}

export function Methodology({ title, summary, children, defaultOpen = false }: MethodologyProps) {
  return (
    <details className="lab-disclosure" open={defaultOpen}>
      <summary>{title}</summary>
      {summary && <p className="lab-evidence-note">{summary}</p>}
      <div className="lab-disclosure__body">{children}</div>
    </details>
  )
}
