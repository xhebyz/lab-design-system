import { ExternalLink } from 'lucide-react'
import { Badge, Section } from '../../components/shared/Section'
import { sources } from '../../domain/legislation/sources'
import { isoDate } from '../../lib/format'

export function Sources() {
  return (
    <Section
      id="fuentes"
      number="06"
      label="FUENTES Y METODOLOGÍA"
      title="De dónde vienen los datos."
      description="Documentos oficiales, estudios y referencias con su fecha y estado de verificación."
    >
      <div className="methodology panel">
        <h3>Cómo leer las cifras</h3>
        <p>
          Los datos oficiales provienen de organismos públicos. Los estudios de mercado describen
          sus muestras, las proyecciones anticipan valores futuros y las estimaciones se pueden
          revisar con nuevos antecedentes. Las simulaciones combinan tus datos con las reglas
          publicadas aquí. El sello «pendiente» indica que falta comprobar la cifra o su
          procedencia.
        </p>
      </div>
      <div className="source-grid">
        {sources.map((item) => (
          <article id={'fuente-' + item.id} className="panel info-card source" key={item.id}>
            <div className="badge-row">
              <Badge>{item.type}</Badge>
              <Badge
                tone={item.status.toLowerCase().includes('pendiente') ? 'warning' : 'positive'}
              >
                {item.status}
              </Badge>
            </div>
            <p className="meta">{item.institution}</p>
            <h3>
              <a href={item.url}>
                {item.name} <ExternalLink size={16} />
              </a>
            </h3>
            <p>{item.note}</p>
            <dl>
              <div>
                <dt>Publicación</dt>
                <dd>{isoDate(item.published)}</dd>
              </div>
              <div>
                <dt>Actualización</dt>
                <dd>{isoDate(item.updated)}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </Section>
  )
}
