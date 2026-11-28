import type { DataColumn, TerritoryGroup } from '@seba-araos/ui'

export const exampleNotice = 'Datos ficticios · ilustración sanitaria y territorial'

export const territories = [
  { id: 'costa', name: 'Costa Norte', visits: 960, coverage: 80 },
  { id: 'valle', name: 'Valle Central', visits: 1440, coverage: 72 },
  { id: 'sierra', name: 'Sierra Sur', visits: 720, coverage: 60 },
] as const

export type Territory = (typeof territories)[number]

const number = new Intl.NumberFormat('es-CL', { useGrouping: true })
export const totalVisits = number.format(territories.reduce((total, row) => total + row.visits, 0))
export const columns: DataColumn<Territory>[] = [
  { id: 'territory', label: 'Territorio ficticio', rowHeader: true, render: (row) => row.name },
  { id: 'visits', label: 'Atenciones', numeric: true, render: (row) => number.format(row.visits) },
  { id: 'coverage', label: 'Cobertura', numeric: true, render: (row) => `${row.coverage} %` },
]

export const territoryGroups: TerritoryGroup[] = [
  { label: 'Zona costera', options: [{ value: 'costa', label: 'Costa Norte' }] },
  { label: 'Zona interior', options: [
    { value: 'valle', label: 'Valle Central' },
    { value: 'sierra', label: 'Sierra Sur' },
  ] },
]

const csv = [
  'territorio_ficticio,atenciones,cobertura_pct',
  ...territories.map(({ name, visits, coverage }) => `${name},${visits},${coverage}`),
].join('\n') + '\n'
const json = JSON.stringify({ ficticio: true, territorios: territories }, null, 2) + '\n'

export const exportsExample = {
  csv: {
    href: `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`,
    fileName: 'salud-datos-ficticios.csv',
    label: 'Descargar datos ficticios',
    format: 'CSV',
    size: `${new TextEncoder().encode(csv).byteLength} B`,
  },
  json: {
    href: `data:application/json;charset=utf-8,${encodeURIComponent(json)}`,
    fileName: 'salud-datos-ficticios.json',
    label: 'Descargar datos ficticios',
    format: 'JSON',
    size: `${new TextEncoder().encode(json).byteLength} B`,
  },
}

export const coverageFormula = String.raw`C = \frac{\text{atenciones completadas}}{\text{atenciones programadas}} \times 100`
