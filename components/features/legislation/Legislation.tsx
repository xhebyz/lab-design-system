import { ExternalLink } from 'lucide-react'
import { Section } from '../../components/shared/Section'
import { source } from '../../domain/legislation/sources'

const comparisons = [
  [
    'Acceso',
    'La obligación del artículo 203 recae en empresas con 20 o más trabajadoras, con casos especiales previstos en la norma.',
    'Elimina el umbral y amplía gradualmente el derecho a trabajadoras, trabajadores e independientes que cumplan las condiciones.',
  ],
  [
    'Financiamiento',
    'El empleador obligado provee o paga el servicio según la modalidad aplicable.',
    'Se crea un Fondo de Sala Cuna. La Cámara informó una cotización de 0,30%, con ajustes al Seguro de Cesantía.',
  ],
  [
    'Copago',
    'El artículo 203 regula el cumplimiento de la obligación del empleador.',
    'Para los casos cubiertos por el nuevo mecanismo, puede haber un saldo familiar cuando el aporte y el suplemento no cubren el precio.',
  ],
]
const milestones = [
  ['2022', 'Ingreso del proyecto al Senado.'],
  ['08 sep 2026', 'El Senado despacha el proyecto a segundo trámite.'],
  ['18 nov 2026', 'La Cámara vota el proyecto con modificaciones.'],
  ['25 nov 2026', 'El Senado aprueba las modificaciones de la Cámara.'],
  ['26 nov 2026', 'Oficio de ley al Ejecutivo.'],
  [
    'Por confirmar',
    'Promulgación, publicación en el Diario Oficial y fechas efectivas de entrada en vigencia.',
  ],
]

export function Legislation() {
  return (
    <Section
      id="ley"
      number="02"
      label="LA LEY"
      title="¿Qué cambia con la reforma?"
      description="Una guía ciudadana al proyecto de Sala Cuna Universal y a su tramitación."
    >
      <div className="three-col">
        <article className="panel info-card">
          <h3>Quiénes pueden acceder</h3>
          <p>
            El proyecto amplía el derecho laboral de sala cuna para familias con niñas y niños
            menores de dos años. Incluye a independientes bajo condiciones de cotización y aplica
            por etapas según el grupo.
          </p>
        </article>
        <article className="panel info-card">
          <h3>Cómo se paga</h3>
          <p>
            El fondo financia aportes al sostenedor con cotizaciones y respaldo fiscal. El monto
            base se definirá por región. Los hogares hasta el 60% del RSH pueden recibir un
            suplemento focalizado según requisitos. El copago es el saldo que queda a cargo de la
            familia en el modelo.
          </p>
        </article>
        <article className="panel info-card">
          <h3>Acceso laboral y educativo</h3>
          <p>
            El derecho laboral se activa bajo condiciones de trabajo y cotización. La cobertura
            educativa mide cuántos niños y niñas están matriculados respecto de la población en edad
            de asistir.
          </p>
        </article>
      </div>
      <div className="panel table-panel">
        <table className="responsive-table">
          <caption>Del artículo 203 al proyecto despachado</caption>
          <thead>
            <tr>
              <th scope="col">Tema</th>
              <th scope="col">Régimen anterior</th>
              <th scope="col">Reforma</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map(([label, before, after]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td data-label="Régimen anterior">{before}</td>
                <td data-label="Reforma">{after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="two-col">
        <article className="panel info-card">
          <h3>Tramitación legislativa</h3>
          <ol className="timeline">
            {milestones.map(([date, event]) => (
              <li key={date}>
                <strong>{date}</strong>
                <span>{event}</span>
              </li>
            ))}
          </ol>
          <div className="link-list">
            <a href={source('camara').url}>
              Historial oficial del boletín <ExternalLink size={15} />
            </a>
            <a href={source('oficio').url}>
              Descargar oficio al Ejecutivo (Word) <ExternalLink size={15} />
            </a>
          </div>
        </article>
        <article className="panel info-card">
          <h3>Cuándo empezaría a aplicarse</h3>
          <p>
            La promulgación formaliza el texto y la publicación lo incorpora al Diario Oficial. La
            vigencia se cuenta desde la publicación, según las reglas transitorias y el grupo que
            accede.
          </p>
          <p>
            El informe de Hacienda describe una vigencia general desde el sexto mes, con fases
            laborales desde los meses 12, 36 y 48 y un calendario distinto para independientes. Las
            fechas de calendario requieren la publicación.
          </p>
          <a href={source('mintrab').url}>
            Consultar el resumen de implementación <ExternalLink size={15} />
          </a>
          <br />
          <a href={source('hacienda').url}>
            Consultar disposiciones transitorias <ExternalLink size={15} />
          </a>
        </article>
      </div>
    </Section>
  )
}
