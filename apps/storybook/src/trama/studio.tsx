import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import {
  createTramaComposition, createTramaPattern, getTramaPreset, importTramaDesign, renderCompositionSvg,
  renderPatternSvg, serializeComposition, serializePattern, styleTramaPattern, tramaPatternPresets,
  tramaPresets, transformTramaComposition, validatePattern,
} from '@seba-araos/brand/trama'
import type {
  TramaComposition, TramaModule, TramaPatternComposition, TramaPatternPreset, TramaPreset,
} from '@seba-araos/brand/trama'
import { tramaColors } from '@seba-araos/tokens/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { TramaPattern, TramaSymbol } from '@seba-araos/ui/trama'
import { DownloadData } from '@seba-araos/ui'
import { useIdentityMotion } from './motion'

const initialIdentity = getTramaPreset('personal')
const initialPattern = createTramaPattern('alternate', { spacing: 12 })
const presetLabel = (value: string) => value === 'custom' ? 'Personalizada' : value.toUpperCase()

function Select<T extends string>({
  label, value, options, change,
}: { label: string; value: T; options: readonly T[]; change: (value: T) => void }) {
  return (
    <label>{label}
      <select value={value} onChange={(event) => {
        const next = options.find((option) => option === event.target.value)
        if (next !== undefined) change(next)
      }}>
        {options.map((option) => <option key={option} value={option}>{presetLabel(option)}</option>)}
      </select>
    </label>
  )
}

function Numeric({
  label, value, min, max, step = 1, change,
}: { label: string; value: number; min: number; max: number; step?: number; change: (value: number) => void }) {
  return (
    <label>{label}
      <input type="number" value={value} min={min} max={max} step={step} onChange={(event) => {
        const next = event.target.valueAsNumber
        if (Number.isFinite(next) && next >= min && next <= max && (step < 1 || Number.isInteger(next))) change(next)
      }} />
    </label>
  )
}

function Toggle({ label, checked, change }: { label: string; checked: boolean; change: (value: boolean) => void }) {
  return <label className="trama-studio__toggle"><input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} />{label}</label>
}

function Color({ label, value, change }: { label: string; value: string; change: (color: string) => void }) {
  return <label>{label}<input type="color" value={value} onChange={(event) => change(event.target.value)} /></label>
}

function Fields({ name, children }: { name: string; children: ReactNode }) {
  return <fieldset className="trama-studio__fields"><legend>{name}</legend>{children}</fieldset>
}

function downloadProps(content: string, extension: 'svg' | 'json', suffix: string) {
  const mime = extension === 'svg' ? 'image/svg+xml' : 'application/json'
  return {
    href: `data:${mime};charset=utf-8,${encodeURIComponent(content)}`,
    fileName: `trama-${suffix}.${extension}`,
    format: extension.toUpperCase(),
  }
}

export function Studio() {
  const [mode, setMode] = useState<'identity' | 'pattern'>('identity')
  const [identity, setIdentity] = useState(initialIdentity)
  const [preset, setPreset] = useState<TramaPreset | 'custom'>('personal')
  const [moduleIndex, setModuleIndex] = useState(0)
  const [pattern, setPattern] = useState(initialPattern)
  const [patternPreset, setPatternPreset] = useState<TramaPatternPreset | 'custom'>('alternate')
  const [unit, setUnit] = useState<TramaPreset | 'custom'>('unit')
  const [theme, setTheme] = useState<TramaTheme>('dark')
  const [monochrome, setMonochrome] = useState(false)
  const [grid, setGrid] = useState(false)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const copyField = useRef<HTMLTextAreaElement>(null)
  const { preview, show } = useIdentityMotion(initialIdentity)
  const activeModule = identity.modules[moduleIndex] ?? identity.modules[0]
  const styledPattern = useMemo(() => styleTramaPattern(pattern, { theme, monochrome }), [pattern, theme, monochrome])
  const json = useMemo(() => mode === 'identity' ? serializeComposition(identity) : serializePattern(pattern), [mode, identity, pattern])
  const svg = useMemo(() => mode === 'identity'
    ? renderCompositionSvg(transformTramaComposition(identity, { theme, monochrome }), { padding: 8 })
    : renderPatternSvg(styledPattern), [mode, identity, theme, monochrome, styledPattern])
  const repeatSvg = useMemo(() => mode === 'pattern' ? renderCompositionSvg(styledPattern.source, { padding: 8 }) : '', [mode, styledPattern])


  function updateIdentity(value: TramaComposition, selected: TramaPreset | 'custom' = 'custom') {
    try {
      const next = createTramaComposition(value)
      setIdentity(next)
      setPreset(selected)
      setModuleIndex((index) => Math.min(index, Math.max(0, next.modules.length - 1)))
      show(next)
      setError('')
    } catch {
      setError('La identidad excede los límites de composición.')
    }
  }

  function updateModule(changes: Partial<TramaModule>) {
    updateIdentity({ ...identity, modules: identity.modules.map((module) => module.id === activeModule?.id ? { ...module, ...changes } : module) })
  }

  function updatePattern(changes: Partial<TramaPatternComposition>) {
    try {
      setPattern(validatePattern({ ...pattern, ...changes }))
      setError('')
    } catch {
      setError('Reduce las filas, las columnas o la cantidad de módulos de la unidad.')
    }
  }

  function reset() {
    updateIdentity(initialIdentity, 'personal')
    setPattern(initialPattern)
    setPatternPreset('alternate')
    setUnit('unit')
    setModuleIndex(0)
    setMode('identity')
    setTheme('dark')
    setMonochrome(false)
    setGrid(false)
    setInput('')
    setManualCopy('')
    setFeedback('Configuración restablecida.')
  }

  function load(text: string) {
    try {
      const model = importTramaDesign(text)
      if ('kind' in model) {
        setPattern(model)
        setPatternPreset('custom')
        setUnit('custom')
        setMode('pattern')
      } else {
        updateIdentity(model)
        setMode('identity')
      }
      setError('')
      setFeedback('Composición importada.')
    } catch {
      setFeedback('')
      setError('El JSON es inválido o supera los límites de TRAMA.')
    }
  }

  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 64_000) {
      setError('El archivo JSON supera los 64 KB.')
      return
    }
    try {
      load(await file.text())
    } catch {
      setError('No se pudo leer el archivo JSON.')
    }
  }

  async function copy(text: string) {
    setManualCopy('')
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('Copiado al portapapeles.')
    } catch {
      setManualCopy(text)
      setFeedback('Selecciona y copia el texto del campo de respaldo.')
      requestAnimationFrame(() => copyField.current?.select())
    }
  }

  function copyReact() {
    const component = mode === 'identity' ? 'TramaSymbol' : 'TramaPattern'
    const source = mode === 'identity' ? 'composition' : 'pattern'
    void copy(`import { ${component} } from '@seba-araos/ui/trama'\n\n<${component} ${source}={${json.trim()}} theme="${theme}" monochrome={${monochrome}} />`)
  }

  const uniformSeparation = identity.modules[0]?.offset ?? 0
  const separated = (delta: number) => ({
    ...identity, modules: identity.modules.map((module) => ({ ...module, offset: Math.min(2048, module.offset + delta) })),
  })

  return (
    <section className="trama-gallery trama-studio" aria-labelledby="trama-studio-title" data-trama-theme={theme}>
      <header>
        <h1 id="trama-studio-title">TRAMA Studio</h1>
        <p>Edita una identidad o repite su estructura. Exporta la pieza en SVG y guarda los parámetros en JSON.</p>
      </header>
      <div className="trama-studio__layout">
        <div className="trama-studio__controls">
          <Fields name="Documento">
            <Select label="Modo" value={mode} options={['identity', 'pattern']} change={setMode} />
            <Select label="Tema" value={theme} options={['light', 'dark']} change={setTheme} />
            <Toggle label="Monocromo" checked={monochrome} change={setMonochrome} />
            <Toggle label="Retícula" checked={grid} change={setGrid} />
            <button type="button" onClick={reset}>Restablecer</button>
          </Fields>
          {mode === 'identity' ? (
            <>
              <Fields name="Identidad">
                <Select label="Preset de identidad" value={preset} options={[...tramaPresets, 'custom']} change={(value) => {
                  if (value !== 'custom') updateIdentity(getTramaPreset(value), value)
                }} />
                <Numeric label="Cantidad de módulos" value={identity.modules.length} min={identity.core.visible ? 0 : 1}
                  max={64} change={(count) => {
                    const template = getTramaPreset('unit').modules[0]
                    const modules = Array.from({ length: count }, (_, index) => ({
                      ...(identity.modules[index] ?? template), id: `studio-${index}`, rotation: index * 360 / count,
                    }))
                    updateIdentity({ ...identity, modules })
                  }} />
                <Numeric label="Rotación global" value={identity.rotation} min={-3600} max={3600} change={(rotation) => updateIdentity({ ...identity, rotation })} />
                <Numeric label="Separación" value={uniformSeparation} min={-2048} max={2048} change={(separation) => updateIdentity(transformTramaComposition(identity, { separation }))} />
                <Toggle label="Mostrar núcleo" checked={identity.core.visible} change={(visible) => updateIdentity({ ...identity, core: { ...identity.core, visible } })} />
                <Numeric label="Tamaño del núcleo" value={identity.core.size} min={1} max={2048} change={(size) => updateIdentity({ ...identity, core: { ...identity.core, size } })} />
                <Color label="Color del núcleo" value={identity.core.color} change={(color) => updateIdentity({ ...identity, core: { ...identity.core, color } })} />
              </Fields>
              {activeModule && (
                <Fields name="Módulo">
                  <Numeric label="Módulo a editar" value={moduleIndex + 1} min={1} max={identity.modules.length} change={(index) => setModuleIndex(index - 1)} />
                  <Numeric label="Rotación individual" value={activeModule.rotation} min={-3600} max={3600} step={0.01} change={(rotation) => updateModule({ rotation })} />
                  <Numeric label="Escala del módulo" value={activeModule.scale} min={0.001} max={32} step={0.001} change={(scale) => updateModule({ scale })} />
                  <Toggle label="Reflejar X" checked={activeModule.reflectX} change={(reflectX) => updateModule({ reflectX })} />
                  <Toggle label="Reflejar Y" checked={activeModule.reflectY} change={(reflectY) => updateModule({ reflectY })} />
                  <Color label="Color del módulo" value={activeModule.color} change={(color) => updateModule({ color })} />
                </Fields>
              )}
            </>
          ) : (
            <Fields name="Patrón">
              <Select label="Preset de patrón" value={patternPreset} options={[...tramaPatternPresets, 'custom']} change={(value) => {
                if (value === 'custom') return
                const next = createTramaPattern(value)
                setPattern(next)
                setPatternPreset(value)
                setUnit(value === 'identity' ? 'personal' : 'unit')
                setError('')
              }} />
              <Select label="Unidad de repetición" value={unit} options={[...tramaPresets, 'custom']} change={(value) => {
                const source = value === 'custom' ? identity : getTramaPreset(value, value === 'unit' ? { rotation: 0 } : {})
                try {
                  setPattern(validatePattern({ ...pattern, source }))
                  setUnit(value)
                  setError('')
                } catch {
                  setError('La unidad elegida excede el límite de figuras con estas dimensiones.')
                }
              }} />
              <Select label="Distribución" value={pattern.layout} options={['grid', 'radial']} change={(layout) => updatePattern({ layout })} />
              <Numeric label="Filas o anillos" value={pattern.rows} min={1} max={32} change={(rows) => updatePattern({ rows })} />
              <Numeric label="Columnas o posiciones" value={pattern.columns} min={1} max={32} change={(columns) => updatePattern({ columns })} />
              <Numeric label="Espaciado" value={pattern.spacing} min={0} max={4096} change={(spacing) => updatePattern({ spacing })} />
              <Numeric label="Rotación de celda" value={pattern.rotation} min={-3600} max={3600} change={(rotation) => updatePattern({ rotation })} />
              <Numeric label="Rotación alterna" value={pattern.alternateRotation} min={-3600} max={3600} change={(alternateRotation) => updatePattern({ alternateRotation })} />
              <Select label="Reflexión alterna" value={pattern.alternateReflection} options={['none', 'x', 'y']} change={(alternateReflection) => updatePattern({ alternateReflection })} />
              <Numeric label="Desfase de fila" value={pattern.rowOffset} min={-0.9} max={0.9} step={0.05} change={(rowOffset) => updatePattern({ rowOffset })} />
              <Numeric label="Desfase de columna" value={pattern.columnOffset} min={-0.9} max={0.9} step={0.05} change={(columnOffset) => updatePattern({ columnOffset })} />
              <Toggle label="Núcleo en la unidad" checked={pattern.source.core.visible}
                change={(visible) => updatePattern({ source: { ...pattern.source, core: { ...pattern.source.core, visible } } })} />
              <Toggle label="Alternancia cromática" checked={pattern.colors.length > 0}
                change={(enabled) => updatePattern({ colors: enabled ? [tramaColors.node, tramaColors.operation] : [] })} />
              {pattern.colors.length > 0 && <>
                <Color label="Primer color" value={pattern.colors[0]} change={(color) => updatePattern({ colors: [color, pattern.colors[1] ?? tramaColors.operation] })} />
                <Color label="Segundo color" value={pattern.colors[1] ?? tramaColors.operation} change={(color) => updatePattern({ colors: [pattern.colors[0], color] })} />
              </>}
            </Fields>
          )}
        </div>
        <div className="trama-studio__result">
          <div className="trama-studio__canvas" data-grid={grid} data-mode={mode}>
            {mode === 'identity'
              ? <TramaSymbol composition={preview} theme={theme} monochrome={monochrome} size={300} label="Vista previa de la identidad" />
              : <TramaPattern key={json} className="trama-studio__pattern-update" pattern={styledPattern} label="Vista previa del patrón" />}
          </div>
          {mode === 'identity' && (
            <div className="trama-studio__actions">
              <button type="button" onClick={() => show(identity, separated(110))}>Ensamblar</button>
              <button type="button" onClick={() => updateIdentity(separated(36))}>Separar</button>
              <button type="button" onClick={() => updateIdentity(transformTramaComposition(identity, { separation: 0 }))}>Converger</button>
            </div>
          )}
          <div className="trama-studio__actions">
            <DownloadData {...downloadProps(svg, 'svg', mode === 'identity' ? 'identidad' : 'patron')} label="Descargar gráfico" />
            <DownloadData {...downloadProps(json, 'json', 'parametros')} label="Descargar parámetros" />
            {repeatSvg && <DownloadData {...downloadProps(repeatSvg, 'svg', 'unidad')} label="Descargar unidad" />}
            <button type="button" onClick={copyReact}>Copiar código React</button>
            <button type="button" onClick={() => { void copy(json) }}>Copiar parámetros</button>
          </div>
          <Fields name="Importar composición">
            <label>JSON de TRAMA<textarea rows={4} value={input} maxLength={64_000} onChange={(event) => setInput(event.target.value)} /></label>
            <button type="button" disabled={!input.trim()} onClick={() => load(input)}>Importar JSON</button>
            <label>Archivo JSON<input type="file" accept=".json,application/json" onChange={(event) => { void loadFile(event) }} /></label>
          </Fields>
          {manualCopy && <label>Texto para copiar<textarea ref={copyField} readOnly value={manualCopy} rows={4} /></label>}
          <p role="status">{feedback}</p>
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </section>
  )
}
