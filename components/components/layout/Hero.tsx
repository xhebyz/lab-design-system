import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  CircleDollarSign,
  Landmark,
  UsersRound,
} from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../shared/Section'
import { parameters } from '../../domain/calculator/model'
import { national } from '../../domain/geography/territories'
import { legislativeStatus } from '../../domain/legislation/sources'
import { clp } from '../../lib/format'

const metrics = [
  {
    label: 'Aporte referencial',
    value: clp(parameters.defaultContribution),
    detail: 'Dipres (atribución pendiente) · sin fecha',
    status: 'Estimación pendiente',
    icon: Landmark,
    id: 'dipres',
  },
  {
    label: 'Mensualidad nacional',
    value: clp(national.price),
    detail: 'Pluxee (atribuido) · 2027',
    status: 'Proyección pendiente',
    icon: CircleDollarSign,
    id: 'pluxee',
  },
  {
    label: 'Cobertura en sala cuna',
    value: '18,5%',
    detail: 'Educación Parvularia · 2024',
    status: 'Dato oficial',
    icon: UsersRound,
    id: 'sdep',
  },
  {
    label: 'Estado legislativo',
    value: legislativeStatus.label,
    detail: 'Congreso · ' + legislativeStatus.checked,
    status: 'Oficio al Ejecutivo',
    icon: BookOpen,
    id: 'camara',
  },
]

export function Hero() {
  return (
    <section id="inicio" className="hero shell" aria-labelledby="title">
      <div className="hero-main">
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> CHILE <i /> DATOS ABIERTOS
          </p>
          <h1 id="title">
            Sala Cuna
            <br />
            Abierta<span>.</span>
          </h1>
          <p className="tagline">Entender la ley. Transparentar los datos. Simular el copago.</p>
          <p className="hero-description">
            Una herramienta ciudadana para entender la reforma de Sala Cuna Universal y explorar
            cuánto podría pagar tu familia.
          </p>
          <div className="actions">
            <Button variant="primary" asChild>
              <a href="#simulador">
                Simular mi copago <ArrowDownRight size={19} />
              </a>
            </Button>
            <Button asChild>
              <a href="#ley">
                Conocer la ley <ArrowRight size={17} />
              </a>
            </Button>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="visual-top">
            <span>BOLETÍN 14.782-13</span>
            <span>
              <i /> CHILE
            </span>
          </div>
          <div className="blueprint">
            {Array.from({ length: 30 }, (_, i) => (
              <span
                key={i}
                style={{ '--cell': i } as React.CSSProperties}
                className={
                  [8, 9, 13, 14, 15, 16, 19, 20, 21, 22, 25, 26, 27, 28].includes(i) ? 'lit' : ''
                }
              />
            ))}
          </div>
          <div className="visual-bottom">
            <span>
              FONDO SOLIDARIO
              <br />
              <b>+ SUPLEMENTO</b>
            </span>
            <span>
              APORTE
              <br />
              <b>FAMILIAR</b>
            </span>
          </div>
        </div>
      </div>
      <div className="metrics">
        {metrics.map(({ label, value, detail, status, icon: Icon, id }, i) => (
          <article className="metric" key={id}>
            <div className="metric-label">
              <Icon size={17} aria-hidden="true" />
              {label}
            </div>
            <strong>{value}</strong>
            <a href={'#fuente-' + id}>{detail}</a>
            <Badge tone={i < 2 ? 'warning' : 'positive'}>{status}</Badge>
          </article>
        ))}
      </div>
    </section>
  )
}
