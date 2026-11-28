import katex from 'katex'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import { bands, calculate, parameters, type CalculationInput } from '../../domain/calculator/model'
import { source } from '../../domain/legislation/sources'
import { Section, Badge } from '../../components/shared/Section'
import { clp, percent, decimal } from '../../lib/format'

function Formula({ math }: { math: string }) {
  return (
    <div
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, { output: 'htmlAndMathml', throwOnError: false }),
      }}
    />
  )
}
const slash = String.fromCharCode(92)
const cap = parameters.supplementCap
const colors = ['var(--accent)', 'var(--info)', 'var(--warning)']

function Curves({ input }: { input: CalculationInput }) {
  const result = calculate(input)
  const maximum = Math.min(
    1_000_000_000,
    Math.ceil(Math.max(650_000, input.price * 1.2, result.capStartsAt * 1.15)),
  )
  const pricePoints = [
    ...new Set([
      0,
      input.contribution,
      Math.min(maximum, Math.ceil(result.capStartsAt)),
      input.price,
      ...Array.from({ length: 25 }, (_, i) => Math.round((maximum * i) / 24)),
    ]),
  ].sort((a, b) => a - b)
  const rows = pricePoints.map((price) =>
    Object.fromEntries([
      ['price', price],
      ...bands.map(({ max, label }) => [
        label,
        calculate({ ...input, price: price, rsh: max }).monthly,
      ]),
      ['Suplemento', calculate({ ...input, price: price }).supplement],
    ]),
  )
  return (
    <figure className="panel chart-panel">
      <figcaption>Cómo cambia el copago al subir el precio</figcaption>
      <div aria-hidden="true" className="line-chart">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 320, height: 275 }}
        >
          <LineChart data={rows} accessibilityLayer={false} margin={{ right: 15, top: 10 }}>
            <CartesianGrid stroke="var(--border)" />
            <XAxis
              dataKey="price"
              type="number"
              domain={[0, pricePoints.at(-1)!]}
              tickFormatter={(value) => decimal(value / 1000) + 'k'}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
            />
            <YAxis
              width={45}
              tickFormatter={(value) => decimal(value / 1000) + 'k'}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
            />
            <Tooltip
              labelFormatter={(value) => 'Precio: ' + clp(Number(value))}
              formatter={(value) => clp(Number(value))}
            />
            <Legend />
            <ReferenceLine x={input.contribution} stroke="var(--muted)" strokeDasharray="5 4" />
            <ReferenceLine x={result.capStartsAt} stroke="var(--warning)" strokeDasharray="5 4" />
            {bands.map(({ label }, i) => (
              <Line
                key={label}
                dataKey={label}
                dot={false}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                isAnimationActive={false}
              />
            ))}
            <Line
              dataKey="Suplemento"
              dot={false}
              stroke="var(--ink)"
              strokeDasharray="4 3"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="chart-note">
        El copago empieza sobre <strong>{clp(input.contribution)}</strong>. El suplemento del tramo
        elegido deja de crecer desde <strong>{clp(result.capStartsAt)}</strong> y su máximo es{' '}
        <strong>{clp(Math.round(result.rate * cap * input.contribution))}</strong>.
      </p>
      <details>
        <summary>Ver datos del gráfico</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Precio</th>
              {bands.map(({ label }) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
              <th scope="col">Suplemento</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.price}>
                <th scope="row">{clp(row.price)}</th>
                {bands.map(({ label }) => (
                  <td key={label}>{clp(row[label])}</td>
                ))}
                <td>{clp(row.Suplemento)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
export function Algorithm({ input }: { input: CalculationInput | null }) {
  const result = input && calculate(input)
  const cases = bands
    .map(
      ({ max, rate }, i) =>
        rate + ' & ' + (i ? bands[i - 1].max + '<r' : 'r') + slash + 'le ' + max,
    )
    .join(slash + slash)
  return (
    <Section
      id="algoritmo"
      number="03"
      label="ALGORITMO ABIERTO"
      title="Cada peso, explicado."
      description="La fórmula y sus parámetros están disponibles para revisar cómo se obtiene el resultado mensual."
    >
      <div className="two-col algorithm-grid">
        <article className="panel info-card">
          <Badge tone="warning">
            {parameters.validated ? 'MODELO MENSUAL VALIDADO' : 'MODELO PRELIMINAR'}
          </Badge>
          <h3>Fórmula mensual</h3>
          <p>
            <b>P</b> es el precio mensual, <b>A</b> el aporte base de referencia, <b>r</b> el tramo
            RSH, <b>S</b> el suplemento y <b>C</b> el copago.
          </p>
          <Formula math={'f(r)=' + slash + 'begin{cases}' + cases + slash + 'end{cases}'} />
          <Formula math={'D = ' + slash + 'max(P-A,0)'} />
          <Formula
            math={'S = f(r) ' + slash + 'times ' + slash + 'min(D,' + cap + slash + 'times A)'}
          />
          <Formula math={'C = ' + slash + 'max(0,P-A-S)'} />
          <p>
            El modelo usa pesos enteros, redondea el suplemento al peso más cercano y anualiza en{' '}
            {parameters.months} meses. La matrícula se suma como gasto familiar opcional en esta
            versión.
          </p>
          <a href={source('hacienda').url}>Revisar el artículo 21 en el informe de Hacienda</a>
        </article>
        <article className="panel info-card">
          <h3>Tu cálculo paso a paso</h3>
          {result && input ? (
            <ol className="steps">
              <li>
                <span>Diferencia positiva</span>
                <strong>
                  {clp(input.price)} − {clp(input.contribution)} → {clp(result.difference)}
                </strong>
              </li>
              <li>
                <span>Diferencia que admite suplemento</span>
                <strong>
                  Menor entre {clp(result.difference)} y {clp(cap * input.contribution)} →{' '}
                  {clp(result.eligible)}
                </strong>
              </li>
              <li>
                <span>Suplemento de tu tramo</span>
                <strong>
                  {percent(result.rate)} × {clp(result.eligible)} → {clp(result.supplement)}
                </strong>
              </li>
              <li>
                <span>Saldo de la familia</span>
                <strong>
                  {clp(input.price)} − {clp(result.fund)} = {clp(result.monthly)}
                </strong>
              </li>
            </ol>
          ) : (
            <p>Completa valores válidos en el simulador para ver el desglose.</p>
          )}
        </article>
      </div>
      {input && <Curves input={input} />}
    </Section>
  )
}
