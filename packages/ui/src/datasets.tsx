import { useId } from 'react'
import type { ReactNode } from 'react'
import { ScrollableRegion } from './scrollable-region.js'

export interface DataColumn<Row> {
  id: string
  label: string
  render: (row: Row) => ReactNode
  numeric?: boolean
  rowHeader?: boolean
}

export interface DataTableProps<Row> {
  caption: string
  columns: readonly DataColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => string | number
  emptyMessage?: string
}

export function DataTable<Row>({
  caption, columns, rows, rowKey, emptyMessage = 'No hay registros disponibles.',
}: DataTableProps<Row>) {
  const captionId = useId()

  return (
    <ScrollableRegion className="lab-table-scroll" aria-labelledby={captionId}>
      <table className="lab-data-table">
        <caption id={captionId}>{caption}</caption>
        <thead>
          <tr>{columns.map((column) => (
            <th key={column.id} scope="col" data-numeric={column.numeric}>{column.label}</th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>{columns.map((column) => {
              const Cell = column.rowHeader ? 'th' : 'td'
              return (
                <Cell key={column.id} scope={column.rowHeader ? 'row' : undefined} data-numeric={column.numeric}>
                  {column.render(row)}
                </Cell>
              )
            })}</tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={Math.max(1, columns.length)}>{emptyMessage}</td></tr>}
        </tbody>
      </table>
    </ScrollableRegion>
  )
}

export interface ChartContainerProps {
  title: string
  summary: string
  children: ReactNode
  data: ReactNode
  dataLabel?: string
  source?: ReactNode
}

export function ChartContainer({ title, summary, children, data, dataLabel = 'Ver datos del gráfico', source }: ChartContainerProps) {
  const id = useId()

  return (
    <figure className="lab-evidence lab-chart" aria-labelledby={id}>
      <figcaption id={id} className="lab-evidence-title">{title}</figcaption>
      <p className="lab-evidence-note">{summary}</p>
      <div className="lab-chart__visual" aria-hidden="true" ref={(element) => { element?.setAttribute('inert', '') }}>{children}</div>
      <details className="lab-disclosure">
        <summary>{dataLabel}</summary>
        {data}
      </details>
      {source != null && <div className="lab-evidence-note">{source}</div>}
    </figure>
  )
}

export interface DownloadDataProps {
  href: string
  fileName: string
  label: string
  format: string
  size?: string
}

export function DownloadData({ href, fileName, label, format, size }: DownloadDataProps) {
  return (
    <a className="lab-button lab-download" data-variant="secondary" href={href} download={fileName}>
      {label} <span>{format}{size && ` · ${size}`}</span>
    </a>
  )
}
