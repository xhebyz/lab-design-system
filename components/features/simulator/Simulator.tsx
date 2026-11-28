import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Calculator, ChevronDown, Copy, Info, Link2, MessageCircle } from 'lucide-react'
import { bands, calculate, parameters } from '../../domain/calculator/model'
import {
  communes,
  normalizeTerritory,
  referenceContribution,
  referencePrice,
  regions,
  type Territory,
} from '../../domain/geography/territories'
import { Section, Badge } from '../../components/shared/Section'
import { Button } from '../../components/ui/button'
import { Distribution } from '../../components/charts/Distribution'
import { Bars } from '../../components/charts/Bars'
import { clp } from '../../lib/format'
import { formSchema, simulationUrl, type Simulation } from './state'

export function Simulator({
  initial,
  onChange,
}: {
  initial: Simulation
  onChange: (state: Simulation | null) => void
}) {
  const { control, register, getValues, setValue } = useForm<Simulation>({
    defaultValues: initial,
    resolver: zodResolver(formSchema),
    mode: 'onChange',
  })
  const values = useWatch({ control })
  const parsed = formSchema.safeParse(values)
  const result = parsed.success ? calculate(parsed.data) : null
  const [feedback, setFeedback] = useState('')
  const area = regions.find(({ code }) => code === values.region)
  const reference = referencePrice({
    region: values.region ?? '',
    province: values.province ?? '',
    commune: values.commune ?? '',
  })
  const regionalContribution = referenceContribution(values.region ?? '')
  const priceOrigin = {
    national: 'Referencia nacional',
    region: 'Referencia regional',
    commune: 'Referencia comunal',
  }[reference.level]

  function emit() {
    const next = formSchema.safeParse(getValues())
    onChange(next.success ? next.data : null)
    setFeedback('')
  }

  function changeTerritory(patch: Partial<Territory>) {
    const previous = getValues()
    const next = normalizeTerritory({ ...previous, ...patch })
    setValue('region', next.region)
    setValue('province', next.province)
    setValue('commune', next.commune)
    setValue('price', referencePrice(next).price)
    if (next.region !== previous.region)
      setValue('contribution', referenceContribution(next.region).amount)
    emit()
  }

  const summary =
    result && parsed.success
      ? 'Sala Cuna Abierta · Simulación ' +
        (parameters.validated ? 'referencial' : 'preliminar') +
        '\nCopago mensual: ' +
        clp(result.monthly) +
        '\nCopago anual: ' +
        clp(result.annual) +
        '\n' +
        simulationUrl(parsed.data)
      : ''
  async function copy(value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback(message)
    } catch {
      setFeedback('Copia el enlace manualmente desde el campo de abajo.')
    }
  }

  return (
    <Section
      id="simulador"
      number="01"
      label="SIMULADOR"
      title="Calcula tu copago."
      description="Ajusta los datos de tu caso y descubre cuánto cubriría el fondo y cuánto pagaría tu familia."
    >
      <div className="mobile-result panel" aria-hidden="true">
        <span>Copago mensual estimado</span>
        <strong>{result ? clp(result.monthly) : '—'}</strong>
      </div>
      <div className="sim-grid">
        <form className="panel form-panel" onSubmit={(event) => event.preventDefault()}>
          <h3>
            <Calculator size={19} /> Datos de la simulación
          </h3>
          <div className="fields">
            <label>
              Región{' '}
              <span className="select">
                <select
                  value={values.region}
                  onChange={(event) =>
                    changeTerritory({ region: event.target.value, province: '', commune: '' })
                  }
                >
                  <option value="">Todo Chile</option>
                  {regions.map((row) => (
                    <option value={row.code} key={row.code}>
                      {row.name}
                    </option>
                  ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            {(area?.provinces.length ?? 0) > 1 && (
              <label>
                Provincia{' '}
                <span className="select">
                  <select
                    value={values.province}
                    onChange={(event) =>
                      changeTerritory({ province: event.target.value, commune: '' })
                    }
                  >
                    <option value="">Selecciona provincia</option>
                    {area?.provinces.map((row) => (
                      <option value={row.code} key={row.code}>
                        {row.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown />
                </span>
              </label>
            )}
            <label>
              Comuna{' '}
              <span className="select">
                <select
                  disabled={!values.province}
                  value={values.commune}
                  onChange={(event) => changeTerritory({ commune: event.target.value })}
                >
                  <option value="">Selecciona comuna</option>
                  {communes
                    .filter(({ province }) => province === values.province)
                    .map((row) => (
                      <option value={row.code} key={row.code}>
                        {row.name}
                      </option>
                    ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            <label className="wide">
              Tramo del Registro Social de Hogares{' '}
              <span className="select">
                <select {...register('rsh', { valueAsNumber: true, onChange: emit })}>
                  {bands.map(({ label, max }) => (
                    <option key={max} value={max}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            <label className="wide">
              Precio mensual{' '}
              <span className="money-input">
                <span>$</span>
                <input
                  type="number"
                  min="0"
                  max="1000000000"
                  step="1"
                  inputMode="numeric"
                  aria-describedby="price-ref"
                  aria-invalid={!!(!parsed.success && parsed.error.flatten().fieldErrors.price)}
                  {...register('price', { valueAsNumber: true, onChange: emit })}
                />
              </span>
              <small id="price-ref">
                {values.price === reference.price
                  ? priceOrigin + ' · ' + reference.status
                  : 'Valor ingresado manualmente'}
              </small>
            </label>
            <label>
              Aporte base{' '}
              <span className="money-input">
                <span>$</span>
                <input
                  type="number"
                  min="0"
                  max="1000000000"
                  step="1"
                  inputMode="numeric"
                  aria-describedby="fund-ref"
                  aria-invalid={
                    !!(!parsed.success && parsed.error.flatten().fieldErrors.contribution)
                  }
                  {...register('contribution', { valueAsNumber: true, onChange: emit })}
                />
              </span>
              <small id="fund-ref">
                {values.contribution !== regionalContribution.amount ? (
                  'Valor ingresado manualmente'
                ) : regionalContribution.source ? (
                  <a href={regionalContribution.source}>Referencia regional</a>
                ) : (
                  'Estimación atribuida a Dipres · pendiente'
                )}
              </small>
            </label>
            <label>
              Matrícula anual{' '}
              <span className="money-input">
                <span>$</span>
                <input
                  type="number"
                  min="0"
                  max="1000000000"
                  step="1"
                  inputMode="numeric"
                  aria-invalid={
                    !!(!parsed.success && parsed.error.flatten().fieldErrors.enrollment)
                  }
                  {...register('enrollment', {
                    setValueAs: (value) => (value === '' ? 0 : Number(value)),
                    onChange: emit,
                  })}
                />
              </span>
              <small>Opcional</small>
            </label>
          </div>
          <p className="privacy">
            <Info size={15} /> El cálculo se realiza en tu navegador.
          </p>
        </form>
        <div className="panel result-panel">
          <Badge tone="positive">
            {parameters.validated ? 'RESULTADO REFERENCIAL' : 'RESULTADO SIMULADO'}
          </Badge>
          {result && parsed.success ? (
            <>
              <div className="result-main" aria-live="polite">
                <p>Copago mensual estimado</p>
                <strong>{clp(result.monthly)}</strong>
                <span> / mes</span>
              </div>
              <div className="result-annual">
                <div>
                  Copago anual <strong>{clp(result.annual)}</strong>
                </div>
                {parsed.data.enrollment > 0 && (
                  <>
                    <div>
                      Familia con matrícula <strong>{clp(result.annualWithEnrollment)}</strong>
                    </div>
                    <div>
                      Costo total con matrícula <strong>{clp(result.grossAnnual)}</strong>
                    </div>
                  </>
                )}
              </div>
              <Distribution result={result} />
              <div className="actions">
                <Button type="button" onClick={() => void copy(summary, 'Resultados copiados.')}>
                  <Copy size={16} /> Copiar resultados
                </Button>
                <Button
                  type="button"
                  onClick={() => void copy(simulationUrl(parsed.data), 'Enlace copiado.')}
                >
                  <Link2 size={16} /> Copiar enlace
                </Button>
                <Button asChild>
                  <a
                    href={'https://wa.me/?text=' + encodeURIComponent(summary)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                </Button>
              </div>
              <p className="feedback" role="status">
                {feedback}
              </p>
              {feedback.startsWith('Copia el') && (
                <input
                  aria-label="Enlace de la simulación"
                  readOnly
                  value={simulationUrl(parsed.data)}
                  onFocus={(event) => event.target.select()}
                />
              )}
            </>
          ) : (
            <p role="status">Revisa los montos. Ingresa pesos enteros entre $0 y $1.000.000.000.</p>
          )}
        </div>
      </div>
      {parsed.success && (
        <div className="panel chart-panel">
          <Bars
            label="Copago mensual por tramo del RSH"
            rows={bands.map(({ label, max }) => ({
              name: label,
              value: calculate({ ...parsed.data, rsh: max }).monthly,
            }))}
          />
        </div>
      )}
    </Section>
  )
}
