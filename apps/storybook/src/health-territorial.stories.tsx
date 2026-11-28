import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Button, ChartContainer, DataFreshness, DataSource, DataTable, DownloadData,
  Methodology, Metric, ProjectFooter, ProjectHeader, Section, TerritorySelector,
} from '@seba-araos/ui'
import type { DataColumn } from '@seba-araos/ui'
import { CoverageBars } from './coverage-bars'
import { exampleNotice, territoryGroups } from './fixtures'
import {
  coverageStatus, coverageSummary, formatCount, formatRate, healthDownloads, healthSource,
  periods, selectHealthRows, summarizeCoverage,
} from './health-data'
import type { HealthPeriod, HealthRow } from './health-data'

const columns: readonly DataColumn<HealthRow>[] = [
  { id: 'territory', label: 'Territorio ficticio', rowHeader: true, render: (row) => row.name },
  { id: 'visits', label: 'Completadas', numeric: true, render: (row) => formatCount(row.visits) },
  { id: 'scheduled', label: 'Programadas', numeric: true, render: (row) => formatCount(row.scheduled) },
  { id: 'coverage', label: 'Cobertura (%)', numeric: true, render: (row) => row.coverage === null ? '—' : formatRate(row.coverage) },
  { id: 'status', label: 'Estado', render: (row) => coverageStatus[row.status] },
]

interface HealthTerritorialProps {
  initialPeriod?: HealthPeriod['id']
  initialRequest?: 'ready' | 'loading' | 'error'
}

function HealthTerritorial({ initialPeriod = '2026-06', initialRequest = 'ready' }: HealthTerritorialProps) {
  const [territory, setTerritory] = useState('')
  const [periodId, setPeriodId] = useState<string>(initialPeriod)
  const [request, setRequest] = useState(initialRequest)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const period = periods.find(({ id }) => id === periodId) ?? periods[0]
  const rows = request === 'ready' ? selectHealthRows(period, territory) : []
  const total = summarizeCoverage(rows)
  const rate = total?.coverage ?? null
  const summary = rows.length > 0 ? coverageSummary(rows) : ''
  const unavailable = rows.length === 1 ? coverageStatus[rows[0].status] : 'Sin total comparable'
  function completeRequest() {
    setRequest('ready')
    statusRef.current?.focus()
  }

  return (
    <div className="editorial health-territorial">
      <ProjectHeader
        eyebrow={exampleNotice}
        title="Salud Territorial"
        description="Cobertura de atenciones de salud primaria por territorio y período."
      />
      <main>
        <Section id="filtros" title="Filtros">
          <form className="health-filters" onReset={() => { setTerritory(''); setPeriodId(initialPeriod) }}>
            <TerritorySelector label="Territorio" groups={territoryGroups} placeholder="Todos los territorios"
              value={territory} onChange={(event) => setTerritory(event.target.value)} />
            <div className="lab-territory">
              <label htmlFor="health-period">Período</label>
              <select className="lab-territory__select" id="health-period" value={periodId} onChange={(event) => setPeriodId(event.target.value)}>
                {periods.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <Button type="reset">Restablecer filtros</Button>
          </form>
        </Section>
        <Section id="indicador" title="Cobertura de atención primaria">
          <p ref={statusRef} className="health-status" role="status" tabIndex={-1}>
            {request === 'loading' ? 'Cargando datos ficticios…'
              : request === 'error' ? 'Consulta interrumpida.'
                : `${period.label} · ${rows.length} ${rows.length === 1 ? 'territorio' : 'territorios'}${rows.length > 0 ? ` · Cobertura: ${rate === null ? unavailable : `${formatRate(rate)} %`}` : ' · Sin registros para los filtros seleccionados.'}`}
          </p>
          {request === 'loading' && <Button onClick={completeRequest}>Completar carga de ejemplo</Button>}
          {request === 'error' && (
            <div className="fixture-stack">
              <p role="alert">No se pudieron cargar los datos ficticios. Puedes volver a intentar la consulta.</p>
              <Button onClick={completeRequest}>Reintentar consulta</Button>
            </div>
          )}
          {rows.length > 0 && (
            <>
              <div className="health-evidence">
                <Metric label="Cobertura (%)" value={rate === null ? '—' : formatRate(rate)} unit={rate === null ? undefined : '%'}
                  context={rate === null ? unavailable : 'Atenciones completadas ÷ programadas × 100'} />
                <Metric label="Numerador · atenciones completadas" value={formatCount(total?.visits ?? null)} />
                <Metric label="Denominador · atenciones programadas" value={formatCount(total?.scheduled ?? null)} />
              </div>
              <ChartContainer
                title="Cobertura por territorio"
                summary={summary}
                source={`Fuente: ${healthSource.title} · ${period.label}`}
                data={<DataTable caption="Datos de la visualización sanitaria" columns={columns} rows={rows} rowKey={(row) => row.id} />}
              >
                <CoverageBars rows={rows.map((row) => ({
                  ...row, unavailableLabel: coverageStatus[row.status],
                }))} />
              </ChartContainer>
              <div className="health-downloads">
                {healthDownloads(rows, period, territory).map((download) => <DownloadData key={download.format} {...download} />)}
              </div>
            </>
          )}
          {request === 'ready' && (
            <DataFreshness
              status={period.freshness}
              updated={period.cutoff ? { dateTime: period.cutoff, label: period.cutoffLabel } : undefined}
              note={period.freshness === 'stale' ? 'Serie rezagada de demostración.' : undefined}
            />
          )}
        </Section>
        <Section id="procedencia" title="Procedencia y metodología">
          <DataSource {...healthSource} description="Atenciones programadas y completadas en territorios ficticios." />
          <Methodology title="Cómo se interpreta el indicador" summary="Unidad: porcentaje de atenciones programadas.">
            <p>La cobertura del conjunto divide la suma de completadas por la suma de programadas si todas las filas permiten calcular una tasa.</p>
            <ul>
              <li>Cero observado: ninguna atención completada sobre un total programado positivo.</li>
              <li>Sin datos: el registro del período está ausente.</li>
              <li>Denominador cero: el registro contiene cero atenciones programadas y la tasa es indefinida.</li>
              <li>Dato suprimido: los conteos y la tasa están reservados.</li>
            </ul>
          </Methodology>
        </Section>
      </main>
      <ProjectFooter title="Salud Territorial" description="Caso ficticio de seba.araos / LAB." />
    </div>
  )
}

const meta = {
  title: 'LAB/Salud Territorial',
  component: HealthTerritorial,
  parameters: { editorial: true },
  argTypes: { initialPeriod: { control: false }, initialRequest: { control: false } },
} satisfies Meta<typeof HealthTerritorial>
export default meta
type Story = StoryObj<typeof meta>

export const Explorar: Story = {}
export const Carga: Story = { args: { initialRequest: 'loading' } }
export const Error: Story = { args: { initialRequest: 'error' } }
export const Vacio: Story = { name: 'Vacío', args: { initialPeriod: '2026-07' } }
export const Rezago: Story = { args: { initialPeriod: '2026-04' } }
