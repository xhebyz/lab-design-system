import { Section, Badge } from '../../components/shared/Section'
import {
  calculate,
  compareScenario,
  parameters,
  type CalculationInput,
} from '../../domain/calculator/model'
import { source } from '../../domain/legislation/sources'
import { clp, percent } from '../../lib/format'

export function Scenarios({ input }: { input: CalculationInput | null }) {
  const base = input && calculate(input)
  const alternative = input && compareScenario(input)
  const cap = percent(parameters.hypotheticalCap)
  return (
    <Section
      id="escenarios"
      number="04"
      label="ESCENARIOS LEGISLATIVOS"
      title="¿Y si el copago tuviera un tope?"
      description={
        'Compara la simulación base con la hipótesis de un copago máximo de ' +
        cap +
        ' de la mensualidad.'
      }
    >
      <div className="two-col">
        <article className="panel info-card scenario">
          <Badge tone="neutral">
            {parameters.validated
              ? 'TEXTO APROBADO · MODELO MENSUAL'
              : 'TEXTO APROBADO · VALIDACIÓN PENDIENTE'}
          </Badge>
          <h3>Simulación base</h3>
          <p>
            Usa el aporte y el suplemento mensual del modelo{' '}
            {parameters.validated ? 'validado' : 'preliminar'}.
          </p>
          <strong>
            {base ? clp(base.monthly) : '—'} <small>/ mes</small>
          </strong>
          <p>{base ? clp(base.annual) : '—'} al año</p>
        </article>
        <article className="panel info-card scenario">
          <Badge tone="warning">HIPÓTESIS · SIN VIGENCIA</Badge>
          <h3>Tope de {cap}</h3>
          <p>
            La hipótesis sigue el anuncio de una posible modificación legislativa. La simulación
            toma la mensualidad como base y redondea el tope hacia abajo. La base jurídica sigue por
            definirse.
          </p>
          <strong>
            {alternative ? clp(alternative.monthly) : '—'} <small>/ mes</small>
          </strong>
          <p>{alternative ? clp(alternative.annual) : '—'} al año</p>
          <a href={source('tope').url}>Consultar el anuncio del Ejecutivo</a>
        </article>
      </div>
      {alternative && (
        <p className="callout">
          Diferencia estimada de <strong>{clp(alternative.monthlyDifference)} mensual</strong> y{' '}
          <strong>{clp(alternative.annualDifference)} anual</strong>, sin matrícula.
        </p>
      )}
    </Section>
  )
}
