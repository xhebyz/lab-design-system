import { territories } from './fixtures'

const source = 'Registro ficticio de atención primaria LAB'
export const healthSource = { title: source, publisher: 'Observatorio territorial ficticio' }
export const periods = [
  { id: '2026-06', label: 'Junio 2026', cutoff: '2026-06-30', cutoffLabel: '30 de junio de 2026', freshness: 'current' },
  { id: '2026-05', label: 'Mayo 2026', cutoff: '2026-05-31', cutoffLabel: '31 de mayo de 2026', freshness: 'current' },
  { id: '2026-04', label: 'Abril 2026', cutoff: '2026-04-30', cutoffLabel: '30 de abril de 2026', freshness: 'stale' },
  { id: '2026-07', label: 'Julio 2026', cutoff: null, cutoffLabel: null, freshness: 'unknown' },
] as const

export type HealthPeriod = (typeof periods)[number]
type TerritoryId = (typeof territories)[number]['id']

type Counts =
  | { status: 'observed'; visits: number; scheduled: number }
  | { status: 'zero_denominator'; visits: 0; scheduled: 0 }
  | { status: 'missing' | 'suppressed'; visits: null; scheduled: null }

type Observation = Counts & { id: TerritoryId; period: HealthPeriod['id'] }

const juneScheduled = { costa: 1200, valle: 2000, sierra: 1200 }
const observations: readonly Observation[] = [
  ...territories.map(({ id, visits }): Observation => ({
    id, period: '2026-06', status: 'observed', visits, scheduled: juneScheduled[id],
  })),
  { id: 'costa', period: '2026-05', status: 'observed', visits: 888, scheduled: 1200 },
  { id: 'valle', period: '2026-05', status: 'observed', visits: 0, scheduled: 2000 },
  { id: 'sierra', period: '2026-05', status: 'missing', visits: null, scheduled: null },
  { id: 'costa', period: '2026-04', status: 'observed', visits: 840, scheduled: 1200 },
  { id: 'valle', period: '2026-04', status: 'zero_denominator', visits: 0, scheduled: 0 },
  { id: 'sierra', period: '2026-04', status: 'suppressed', visits: null, scheduled: null },
]

export const coverageStatus = {
  observed: 'Observado',
  zero_denominator: 'Denominador cero',
  missing: 'Sin datos',
  suppressed: 'Dato suprimido',
}
const integer = new Intl.NumberFormat('es-CL', { useGrouping: true })
const decimal = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 })
export const formatCount = (value: number | null) => value === null ? '—' : integer.format(value)
export const formatRate = (value: number) => decimal.format(value)
const coverageRate = (visits: number, scheduled: number) => Math.round(10000 * visits / scheduled) / 100

export function selectHealthRows(period: HealthPeriod, territory: string) {
  return territories.flatMap(({ id, name }) => {
    if (territory && territory !== id) return []
    const observation = observations.find((row) => row.period === period.id && row.id === id)
    if (!observation) return []
    const { visits, scheduled, status } = observation
    return [{ id, name, visits, scheduled, status, coverage: status === 'observed' ? coverageRate(visits, scheduled) : null }]
  })
}

export type HealthRow = ReturnType<typeof selectHealthRows>[number]

export function summarizeCoverage(rows: readonly HealthRow[]) {
  if (rows.length === 0 || rows.some((row) => row.visits === null || row.scheduled === null)) return null

  const visits = rows.reduce((sum, row) => sum + (row.visits ?? 0), 0)
  const scheduled = rows.reduce((sum, row) => sum + (row.scheduled ?? 0), 0)
  const hasUnavailableRate = rows.some((row) => row.status !== 'observed')
  return { visits, scheduled, coverage: hasUnavailableRate ? null : coverageRate(visits, scheduled) }
}

export function coverageSummary(rows: readonly HealthRow[]) {
  return rows.map((row) => `${row.name}: ${row.coverage === null ? coverageStatus[row.status] : `${formatRate(row.coverage)} %`}`).join('; ') + '.'
}

function csvCell(value: string | number | null) {
  if (value === null) return ''
  const field = String(value)
  return /[",\r\n]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field
}

export function healthDownloads(rows: readonly HealthRow[], period: HealthPeriod, territory: string) {
  const unit = '%'
  const csv = [
    ['territorio_ficticio', 'atenciones', 'cobertura_pct', 'id', 'programadas', 'estado', 'unidad',
      'periodo', 'fecha_corte', 'fuente', 'ficticio'],
    ...rows.map((row) => [
      row.name, row.visits, row.coverage, row.id, row.scheduled, row.status, unit, period.id, period.cutoff, source, 'true',
    ]),
  ].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
  const json = JSON.stringify({
    ficticio: true,
    unidad: unit,
    periodo: period.id,
    fecha_corte: period.cutoff,
    fuente: source,
    territorios: rows,
  }, null, 2) + '\n'

  return [
    { format: 'CSV', mime: 'text/csv', content: csv },
    { format: 'JSON', mime: 'application/json', content: json },
  ].map(({ format, mime, content }) => ({
    href: `data:${mime};charset=utf-8,${encodeURIComponent(content)}`,
    fileName: `salud-territorial-ficticia-${period.id}-${territory || 'todos'}.${format.toLowerCase()}`,
    label: 'Descargar datos ficticios',
    format,
    size: `${new TextEncoder().encode(content).byteLength} B`,
  }))
}
