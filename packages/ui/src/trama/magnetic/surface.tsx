import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import {
  importMagneticComposition, magneticLimits, magneticPointFromClient, magneticPosition, moveMagneticNode,
  renderMagneticSvg, serializeMagneticComposition, validateMagneticComposition,
} from '@seba-araos/brand/trama'
import type {
  MagneticComposition, MagneticEdge, MagneticNode, MagneticPosition, MagneticSelection,
} from '@seba-araos/brand/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { MagneticDiagram } from './diagram.js'
import { MagneticEditor, magneticNodeLabels } from './editor.js'

export interface MagneticStorage {
  read(key: string): string | null
  write(key: string, json: string): void
}

type Source =
  | { composition: MagneticComposition; defaultComposition?: never }
  | { composition?: never; defaultComposition: MagneticComposition }

export type TramaMagneticSurfaceProps = Source & {
  mode?: 'presentation' | 'editor'
  readOnly?: boolean
  movable?: boolean
  snapToGrid?: boolean
  labels?: boolean
  theme?: TramaTheme
  label?: string
  /** Scroll keeps the logical canvas at least 600 CSS pixels wide. */
  smallScreen?: 'fit' | 'scroll' | 'text'
  maxWidth?: number
  selection?: MagneticSelection
  defaultSelection?: MagneticSelection
  storageKey?: string
  storage?: MagneticStorage
  onChange?: (composition: MagneticComposition) => void
  onSelectionChange?: (selection: MagneticSelection) => void
  onNodeSelect?: (node: MagneticNode | null) => void
  onNodeActivate?: (node: MagneticNode) => void
  renderContext?: (context: { selection: MagneticSelection; node?: MagneticNode; edge?: MagneticEdge; composition: MagneticComposition }) => ReactNode
}

interface Press {
  pointerId: number
  selection: MagneticSelection
  client: MagneticPosition
  start: MagneticPosition
  node?: MagneticNode
  position?: MagneticPosition
}

const browserStorage: MagneticStorage = {
  read: (key) => window.localStorage.getItem(key),
  write: (key, data) => window.localStorage.setItem(key, data),
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function TramaMagneticSurface({
  composition: controlled, defaultComposition, mode = 'presentation', readOnly = false, movable = true,
  snapToGrid, labels = false, theme = 'dark', label = 'Superficie magnética',
  smallScreen = 'fit', maxWidth, selection: controlledSelection, defaultSelection = null,
  storageKey, storage = browserStorage, onChange, onSelectionChange, onNodeSelect, onNodeActivate, renderContext,
}: TramaMagneticSurfaceProps) {
  const [initial] = useState(() => validateMagneticComposition(controlled ?? defaultComposition))
  const [local, setLocal] = useState(initial)
  const composition = useMemo(() => controlled ? validateMagneticComposition(controlled) : local, [controlled, local])
  const [localSelection, setLocalSelection] = useState(defaultSelection)
  const requested = controlledSelection === undefined ? localSelection : controlledSelection
  const selectedNode = requested?.kind === 'node' ? composition.nodes.find(({ id }) => id === requested.id) : undefined
  const selectedEdge = requested?.kind === 'edge' ? composition.edges.find(({ id }) => id === requested.id) : undefined
  const selection = selectedNode || selectedEdge ? requested : null
  const [temporaryGrid, setTemporaryGrid] = useState<boolean>()
  const [showLabels, setShowLabels] = useState(labels)
  const [focused, setFocused] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ id: string; position: MagneticPosition } | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [importText, setImportText] = useState('')
  const svgRef = useRef<SVGSVGElement>(null)
  const nodeButtons = useRef(new Map<string, HTMLButtonElement>())
  const press = useRef<Press | null>(null)
  const edited = useRef(false)
  const heading = useId()
  const nodeMap = useMemo(() => new Map(composition.nodes.map((node) => [node.id, node])), [composition.nodes])
  const editing = mode === 'editor' && !readOnly
  const canMove = movable && !readOnly
  const snap = snapToGrid ?? composition.grid.snap

  useEffect(() => {
    if (!storageKey || controlled || edited.current) return
    let canceled = false
    queueMicrotask(() => {
      if (canceled || edited.current) return
      try {
        const previous = storage.read(storageKey)
        if (previous) setLocal(importMagneticComposition(previous))
      } catch {
        setMessage('No se pudo recuperar la pizarra guardada. Se conserva la composición inicial.')
      }
    })
    return () => { canceled = true }
  }, [controlled, storageKey, storage])

  function select(next: MagneticSelection, added?: MagneticNode) {
    if (controlledSelection === undefined) setLocalSelection(next)
    onSelectionChange?.(next)
    onNodeSelect?.(next?.kind === 'node' ? added ?? nodeMap.get(next.id) ?? null : null)
  }

  function commit(next: MagneticComposition, announcement: string) {
    let model: MagneticComposition
    try { model = validateMagneticComposition(next) } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Composición Magnetic inválida')
      return false
    }
    setError('')
    setMessage(announcement)
    if (!controlled) {
      edited.current = true
      setLocal(model)
      if (storageKey) {
        try { storage.write(storageKey, serializeMagneticComposition(model)) } catch {
          setMessage(`${announcement} No se pudo guardar en el almacenamiento local.`)
        }
      }
    }
    onChange?.(model)
    return true
  }

  function move(node: MagneticNode, position: MagneticPosition) {
    commit(moveMagneticNode(composition, node.id, position, false), `${node.label}: posición ${Math.round(position.x)}, ${Math.round(position.y)}.`)
  }

  function moveByKey(event: KeyboardEvent<HTMLButtonElement>, node: MagneticNode) {
    const direction: Record<string, readonly [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    }
    if (event.key === 'Escape') {
      select(null)
      return
    }
    const delta = direction[event.key]
    if (!delta || !canMove) return
    event.preventDefault()
    select({ kind: 'node', id: node.id })
    const step = event.altKey || !snap ? 1 : composition.grid.step
    const position = magneticPosition(node, { x: node.position.x + delta[0] * step, y: node.position.y + delta[1] * step },
      composition.surface, composition.grid, snap && !event.altKey)
    move(node, position)
  }

  function logical(event: PointerEvent<HTMLDivElement>) {
    const rect = (svgRef.current ?? event.currentTarget).getBoundingClientRect()
    return magneticPointFromClient({ x: event.clientX, y: event.clientY }, rect, composition.surface)
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || press.current) return
    const target = (event.target as Element).closest('[data-magnetic-hit], [data-magnetic-node], [data-magnetic-edge]')
    const nodeId = target?.getAttribute('data-magnetic-hit') ?? target?.getAttribute('data-magnetic-node')
    const edgeId = target?.getAttribute('data-magnetic-edge')
    const node = nodeId ? nodeMap.get(nodeId) : undefined
    const next = node ? { kind: 'node', id: node.id } as const : edgeId ? { kind: 'edge', id: edgeId } as const : null
    press.current = { pointerId: event.pointerId, selection: next, client: { x: event.clientX, y: event.clientY }, start: logical(event), node }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const down = press.current
    if (!down || down.pointerId !== event.pointerId || !down.node || !canMove) return
    if (!down.position && Math.hypot(event.clientX - down.client.x, event.clientY - down.client.y) < 4) return
    const point = logical(event)
    const position = magneticPosition(down.node, {
      x: down.node.position.x + point.x - down.start.x,
      y: down.node.position.y + point.y - down.start.y,
    }, composition.surface, composition.grid, snap && !event.altKey)
    if (down.position?.x === position.x && down.position.y === position.y) return
    down.position = position
    setPreview({ id: down.node.id, position })
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>, canceled: boolean) {
    const down = press.current
    if (!down || down.pointerId !== event.pointerId) return
    press.current = null
    setPreview(null)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (canceled) return
    select(down.selection)
    if (down.node) nodeButtons.current.get(down.node.id)?.focus({ preventScroll: true })
    if (down.position && down.node && nodeMap.has(down.node.id) && canMove) move(down.node, down.position)
  }

  function reset() {
    if (readOnly) return
    const original = new Map(initial.nodes.map((node) => [node.id, node.position]))
    const next = mode === 'editor' ? initial : {
      ...composition, nodes: composition.nodes.map((node) => ({
        ...node, position: magneticPosition(node, original.get(node.id) ?? node.position, composition.surface, composition.grid, false),
      })),
    }
    if (commit(next, mode === 'editor' ? 'Composición restablecida.' : 'Posiciones restablecidas.')) select(null)
  }

  function load(text: string) {
    try {
      if (commit(importMagneticComposition(text), 'Composición importada.')) {
        select(null)
        setTemporaryGrid(undefined)
        setImportText('')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo importar el documento.')
    }
  }

  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > magneticLimits.jsonLength * 4) {
      setError('El archivo Magnetic supera el límite de importación.')
      return
    }
    try { load(await file.text()) } catch { setError('No se pudo leer el archivo Magnetic.') }
  }

  const displayed = temporaryGrid === undefined ? composition : { ...composition, grid: { ...composition.grid, visible: temporaryGrid } }
  const nodeLabel = (id: string) => nodeMap.get(id)?.label ?? id
  const edgeLabel = (edge: MagneticEdge) => edge.label || `${nodeLabel(edge.from)} a ${nodeLabel(edge.to)}`
  const escape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') select(null)
  }

  return (
    <section className="trama-magnetic" data-trama-theme={theme} data-small-screen={smallScreen}
      aria-labelledby={heading} style={maxWidth ? { maxWidth } : undefined}>
      <header className="trama-magnetic__header">
        <h2 id={heading}>{label}</h2>
        <div className="trama-magnetic__actions">
          <label className="trama-magnetic__toggle"><input type="checkbox" checked={displayed.grid.visible}
            onChange={(event) => {
              if (readOnly) setTemporaryGrid(event.target.checked)
              else commit({ ...composition, grid: { ...composition.grid, visible: event.target.checked } }, 'Retícula actualizada.')
            }} /> Retícula</label>
          <label className="trama-magnetic__toggle"><input type="checkbox" checked={showLabels}
            onChange={(event) => setShowLabels(event.target.checked)} /> Etiquetas</label>
          {canMove && snapToGrid === undefined && <label className="trama-magnetic__toggle"><input type="checkbox" checked={snap}
            onChange={(event) => commit({ ...composition, grid: { ...composition.grid, snap: event.target.checked } }, 'Ajuste actualizado.')} /> Ajuste magnético</label>}
          {!readOnly && <button type="button" onClick={reset}>Restablecer</button>}
        </div>
      </header>
      <div className="trama-magnetic__layout">
        <div className="trama-magnetic__canvas">
          <MagneticDiagram composition={displayed} theme={theme} selection={selection} focused={focused} preview={preview}
            movable={canMove} labels={showLabels} svgRef={svgRef} onPointerDown={pointerDown} onPointerMove={pointerMove}
            onPointerUp={(event) => finishPointer(event, false)} onPointerCancel={(event) => finishPointer(event, true)} />
        </div>
        <aside className="trama-magnetic__panel" aria-label="Información contextual">
          <h3>{selectedNode?.label ?? (selectedEdge ? edgeLabel(selectedEdge) : 'Selección')}</h3>
          {selectedNode ? <p>{magneticNodeLabels[selectedNode.type]}{selectedNode.description ? ` · ${selectedNode.description}` : ''}</p>
            : selectedEdge ? <p>{nodeLabel(selectedEdge.from)} → {nodeLabel(selectedEdge.to)} · {selectedEdge.type === 'feedback' ? 'Retroalimentación' : 'Conexión'}</p>
              : <p>Selecciona una figura o una conexión para ver su contexto.</p>}
          {renderContext?.({ selection, node: selectedNode, edge: selectedEdge, composition })}
          {selectedNode && (onNodeActivate
            ? <button type="button" onClick={() => onNodeActivate(selectedNode)}>Abrir {selectedNode.label}</button>
            : selectedNode.href && <a href={selectedNode.href}>Abrir {selectedNode.label}</a>)}
          {selection && <button type="button" onClick={() => select(null)} onKeyDown={escape}>Quitar selección</button>}
          {editing && <MagneticEditor composition={composition} selection={selection} commit={commit} select={select} />}
          <p role="status" className="trama-magnetic__status">{message}</p>
          {error && <p role="alert">{error}</p>}
        </aside>
      </div>
      <div className="trama-magnetic__inventory">
        <section aria-label="Nodos de la pizarra">
          <h3>Nodos</h3>
          {canMove && <p className="trama-magnetic__hint">Flechas para mover. Alt para mover un paso libre. Escape para quitar la selección.</p>}
          {composition.nodes.length ? <ul>{composition.nodes.map((node) => (
            <li key={node.id}><button type="button" ref={(element) => {
              if (element) nodeButtons.current.set(node.id, element)
              else nodeButtons.current.delete(node.id)
            }} aria-pressed={selection?.kind === 'node' && selection.id === node.id}
              onClick={() => select({ kind: 'node', id: node.id })} onFocus={() => setFocused(node.id)}
              onBlur={() => setFocused(null)} onKeyDown={(event) => moveByKey(event, node)}>{node.label}</button></li>
          ))}</ul> : <p>Pizarra sin nodos.</p>}
        </section>
        <section aria-label="Conexiones de la pizarra">
          <h3>Conexiones</h3>
          {composition.edges.length ? <ul>{composition.edges.map((edge) => (
            <li key={edge.id}><button type="button" aria-pressed={selection?.kind === 'edge' && selection.id === edge.id}
              onClick={() => select({ kind: 'edge', id: edge.id })} onKeyDown={escape}>{edgeLabel(edge)}</button></li>
          ))}</ul> : <p>Sin conexiones.</p>}
        </section>
      </div>
      {mode === 'editor' && <details className="trama-magnetic__files">
        <summary>Importar y exportar</summary>
        <div className="trama-magnetic__actions">
          <button type="button" onClick={() => download(`${composition.id}.json`, serializeMagneticComposition(composition), 'application/json')}>Descargar JSON</button>
          <button type="button" onClick={() => download(`${composition.id}.svg`, renderMagneticSvg(composition, { theme, labels: showLabels, background: true }), 'image/svg+xml')}>Descargar SVG</button>
        </div>
        {editing && <div className="trama-magnetic__form">
          <label>JSON de Magnetic<textarea value={importText} rows={4} maxLength={magneticLimits.jsonLength} onChange={(event) => setImportText(event.target.value)} /></label>
          <button type="button" disabled={!importText.trim()} onClick={() => load(importText)}>Importar JSON</button>
          <label>Archivo JSON<input type="file" accept=".json,application/json" onChange={(event) => { void loadFile(event) }} /></label>
        </div>}
      </details>}
    </section>
  )
}
