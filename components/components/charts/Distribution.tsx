import { clp, percent } from '../../lib/format'
import type { calculate } from '../../domain/calculator/model'

export function Distribution({ result }: { result: ReturnType<typeof calculate> }) {
  return (
    <figure className="distribution">
      <figcaption>Distribución mensual</figcaption>
      <div className="segments" aria-hidden="true">
        <span style={{ flexGrow: result.base }} />
        <span style={{ flexGrow: result.supplement }} />
        <span style={{ flexGrow: result.monthly }} />
      </div>
      <div className="legend">
        <span>
          <i /> Fondo <b>{percent(result.fundShare)}</b>
        </span>
        <span>
          <i /> Familia <b>{percent(result.familyShare)}</b>
        </span>
      </div>
      <dl className="breakdown">
        <div>
          <dt>Aporte base aplicado</dt>
          <dd>{clp(result.base)}</dd>
        </div>
        <div>
          <dt>Suplemento solidario</dt>
          <dd>{clp(result.supplement)}</dd>
        </div>
        <div>
          <dt>Financiamiento total del fondo</dt>
          <dd>{clp(result.fund)}</dd>
        </div>
      </dl>
    </figure>
  )
}
