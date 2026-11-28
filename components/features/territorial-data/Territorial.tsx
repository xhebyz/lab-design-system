import { useState } from 'react'
import { Download } from 'lucide-react'
import { Section, Badge } from '../../components/shared/Section'
import { Button } from '../../components/ui/button'
import { Bars } from '../../components/charts/Bars'
import { national, prices, regions } from '../../domain/geography/territories'
import { source } from '../../domain/legislation/sources'
import { clp, percent } from '../../lib/format'

function exportRows(rows: typeof prices, format: 'csv' | 'json') {
  const records = rows.map((row) => ({
    ...row,
    sourceUrl: row.source ? source(row.source).url : null,
  }))
  const columns = [
    'level',
    'code',
    'name',
    'price',
    'year',
    'type',
    'status',
    'source',
    'sourceUrl',
  ] as const
  const csv = [
    columns.join(','),
    ...records.map((row) =>
      columns.map((key) => '"' + String(row[key] ?? '').replaceAll('"', '""') + '"').join(','),
    ),
  ].join('\r\n')
  const url = URL.createObjectURL(
    new Blob([format === 'csv' ? '\uFEFF' + csv : JSON.stringify(records, null, 2)], {
      type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
    }),
  )
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'sala-cuna-precios.' + format
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function Territorial() {
  const [region, setRegion] = useState('')
  const [commune, setCommune] = useState('')
  const [order, setOrder] = useState('desc')
  const [compare, setCompare] = useState(national.code)
  const reference = prices.find((row) => row.code === compare) ?? national
  const communeOptions = prices.filter(
    (row) => row.level === 'commune' && (!region || row.code.startsWith(region)),
  )
  const rows = prices
    .filter((row) => (!region || row.code.startsWith(region)) && (!commune || row.code === commune))
    .sort((a, b) => (order === 'desc' ? b.price - a.price : a.price - b.price))
  return (
    <Section
      id="datos"
      number="05"
      label="DATOS TERRITORIALES"
      title="El precio cambia con el territorio."
      description="Explora las mensualidades disponibles, compara con un territorio de referencia y descarga la selección."
    >
      <div className="panel info-card">
        <div className="filters">
          <label>
            Región
            <select
              value={region}
              onChange={(event) => {
                setRegion(event.target.value)
                setCommune('')
              }}
            >
              <option value="">Todas</option>
              {regions.map((row) => (
                <option key={row.code} value={row.code}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comuna
            <select value={commune} onChange={(event) => setCommune(event.target.value)}>
              <option value="">Todas</option>
              {communeOptions.map((row) => (
                <option key={row.code} value={row.code}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Orden por precio
            <select value={order} onChange={(event) => setOrder(event.target.value)}>
              <option value="desc">Mayor a menor</option>
              <option value="asc">Menor a mayor</option>
            </select>
          </label>
          <label>
            Comparar con
            <select value={compare} onChange={(event) => setCompare(event.target.value)}>
              {prices.map((row) => (
                <option key={row.code} value={row.code}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="chart-note">
          <Badge tone="warning">Pendiente de verificación</Badge> Referencias de mercado. La
          proyección nacional corresponde a 2027; el período de los demás datos aún requiere
          documentación.
        </p>
        {rows.length ? (
          <>
            <Bars
              label="Precios mensuales de referencia"
              rows={rows.map(({ name, price }) => ({ name, value: price }))}
            />
            <table className="responsive-table">
              <caption>Precios y variación respecto de {reference.name}</caption>
              <thead>
                <tr>
                  <th scope="col">Territorio</th>
                  <th scope="col">Precio mensual</th>
                  <th scope="col">Diferencia</th>
                  <th scope="col">Clasificación</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.code}>
                    <th scope="row">{row.name}</th>
                    <td data-label="Precio mensual">{clp(row.price)}</td>
                    <td data-label="Diferencia">
                      {percent((row.price - reference.price) / reference.price)}
                    </td>
                    <td data-label="Clasificación">{row.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <p role="status">Todavía no hay observaciones de precio para esta selección.</p>
        )}
        <div className="actions">
          <Button type="button" disabled={!rows.length} onClick={() => exportRows(rows, 'csv')}>
            <Download size={16} /> CSV
          </Button>
          <Button type="button" disabled={!rows.length} onClick={() => exportRows(rows, 'json')}>
            <Download size={16} /> JSON
          </Button>
        </div>
      </div>
    </Section>
  )
}
