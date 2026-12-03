import {
  magneticColorRole, magneticEdgeTypes, magneticLimits, magneticNodeTypes, magneticPosition, tramaPresets,
} from '@seba-araos/brand/trama'
import type {
  MagneticComposition, MagneticEdge, MagneticNode, MagneticNodeType, MagneticSelection,
} from '@seba-araos/brand/trama'
import type { FormEvent } from 'react'

export const magneticNodeLabels: Record<MagneticNodeType, string> = {
  system: 'Sistema', operation: 'Operación', node: 'Nodo', trama: 'TRAMA',
}

function nextId(prefix: string, elements: readonly { id: string }[]) {
  let count = 1
  const ids = new Set(elements.map(({ id }) => id))
  while (ids.has(`${prefix}-${count}`)) count++
  return `${prefix}-${count}`
}

function text(data: FormData, name: string) { return String(data.get(name) ?? '').trim() }

function NodeFields({ node, composition, save, remove }: {
  node: MagneticNode; composition: MagneticComposition; save: (node: MagneticNode) => void; remove: () => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const type = magneticNodeTypes.find((value) => value === data.get('type'))
    if (!type) return
    const preset = type === 'trama' ? tramaPresets.find((value) => value === data.get('preset')) : undefined
    const next = {
      ...node, type, preset, size: Number(data.get('size')), rotation: Number(data.get('rotation')),
      label: text(data, 'label'), description: text(data, 'description') || undefined, href: text(data, 'href') || undefined,
      colorRole: type === node.type ? node.colorRole : magneticColorRole(type),
    }
    next.position = magneticPosition(next, { x: Number(data.get('x')), y: Number(data.get('y')) }, composition.surface, composition.grid, false)
    save(next)
  }

  return (
    <form className="trama-magnetic__form" onSubmit={submit}>
      <label>Nombre del nodo<input name="label" defaultValue={node.label} required maxLength={100} /></label>
      <label>Tipo de nodo<select name="type" defaultValue={node.type}>
        {magneticNodeTypes.map((type) => <option key={type} value={type}>{magneticNodeLabels[type]}</option>)}
      </select></label>
      <label>Descripción<textarea name="description" rows={2} defaultValue={node.description} maxLength={600} /></label>
      <div className="trama-magnetic__fields">
        <label>Tamaño<input name="size" type="number" min={16} max={Math.min(240, composition.surface.width / 2, composition.surface.height / 2)} step="any" defaultValue={node.size} required /></label>
        <label>Rotación<input name="rotation" type="number" min={-3600} max={3600} step="any" defaultValue={node.rotation} required /></label>
        <label>Posición X<input name="x" type="number" min={0} max={composition.surface.width} step="any" defaultValue={+node.position.x.toFixed(2)} required /></label>
        <label>Posición Y<input name="y" type="number" min={0} max={composition.surface.height} step="any" defaultValue={+node.position.y.toFixed(2)} required /></label>
      </div>
      <label>Preset para tipo TRAMA<select name="preset" defaultValue={node.preset ?? 'unit'}>
        {tramaPresets.map((preset) => <option key={preset} value={preset}>{preset.toUpperCase()}</option>)}
      </select></label>
      <label>Enlace<input name="href" defaultValue={node.href} maxLength={512} /></label>
      <div className="trama-magnetic__actions">
        <button type="submit">Guardar nodo</button>
        <button type="button" onClick={remove}>Eliminar nodo</button>
      </div>
    </form>
  )
}

function EdgeFields({ edge, nodes, save, remove }: {
  edge?: MagneticEdge; nodes: readonly MagneticNode[]; save: (edge: Omit<MagneticEdge, 'id'>) => void; remove?: () => void
}) {
  return (
    <form className="trama-magnetic__form" onSubmit={(event) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const type = magneticEdgeTypes.find((option) => option === data.get('type'))
      if (!type) return
      save({
        from: text(data, 'from'), to: text(data, 'to'), type,
        route: data.get('route') === 'direct' ? 'direct' : 'orthogonal',
        directed: data.has('directed'), label: text(data, 'label') || undefined,
      })
    }}>
      <div className="trama-magnetic__fields">
        <label>Origen<select name="from" defaultValue={edge?.from ?? nodes[0]?.id} required>
          {nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
        </select></label>
        <label>Destino<select name="to" defaultValue={edge?.to ?? nodes[1]?.id} required>
          {nodes.map((node) => <option key={node.id} value={node.id}>{node.label}</option>)}
        </select></label>
        <label>Tipo de conexión<select name="type" defaultValue={edge?.type ?? 'connection'}>
          <option value="connection">Directa</option><option value="feedback">Retroalimentación</option>
        </select></label>
        <label>Trazado<select name="route" defaultValue={edge?.route ?? 'orthogonal'}>
          <option value="orthogonal">Ortogonal</option><option value="direct">Recto</option>
        </select></label>
      </div>
      <label>Etiqueta de conexión<input name="label" defaultValue={edge?.label} maxLength={100} /></label>
      <label className="trama-magnetic__toggle"><input name="directed" type="checkbox" defaultChecked={edge?.directed ?? true} /> Mostrar dirección</label>
      <div className="trama-magnetic__actions">
        <button type="submit">{edge ? 'Guardar conexión' : 'Crear conexión'}</button>
        {remove && <button type="button" onClick={remove}>Eliminar conexión</button>}
      </div>
    </form>
  )
}

export function MagneticEditor({ composition, selection, commit, select }: {
  composition: MagneticComposition
  selection: MagneticSelection
  commit: (composition: MagneticComposition, message: string) => boolean
  select: (selection: MagneticSelection, node?: MagneticNode) => void
}) {
  const node = selection?.kind === 'node' ? composition.nodes.find(({ id }) => id === selection.id) : undefined
  const edge = selection?.kind === 'edge' ? composition.edges.find(({ id }) => id === selection.id) : undefined
  return (
    <div className="trama-magnetic__editor">
      <button type="button" disabled={composition.nodes.length >= magneticLimits.nodes} onClick={() => {
        const id = nextId('nodo', composition.nodes)
        const candidate: MagneticNode = {
          id, type: 'system', size: 40, rotation: 0, colorRole: 'system', label: `Sistema ${id.slice(5)}`,
          position: { x: composition.surface.width / 2, y: composition.surface.height / 2 },
        }
        // Scan from the centre for a free grid position before falling back to the centre.
        const step = composition.grid.step
        for (let i = 0; i < 100; i++) {
          const offset = i === 0 ? 0 : i * step
          const position = magneticPosition(candidate, {
            x: (candidate.position.x + offset) % composition.surface.width,
            y: (candidate.position.y + Math.floor(offset / composition.surface.width) * step) % composition.surface.height,
          }, composition.surface, composition.grid)
          if (!composition.nodes.some((entry) => Math.hypot(position.x - entry.position.x, position.y - entry.position.y) < (entry.size + candidate.size) / 2 + 8)) {
            candidate.position = position
            break
          }
        }
        if (commit({ ...composition, nodes: [...composition.nodes, candidate] }, 'Nodo añadido.')) select({ kind: 'node', id }, candidate)
      }}>Agregar nodo</button>

      {node && <details open><summary>Editar nodo seleccionado</summary><NodeFields
        key={JSON.stringify(node)}
        node={node} composition={composition}
        save={(updated) => { commit({ ...composition, nodes: composition.nodes.map((item) => item.id === node.id ? updated : item) }, 'Nodo actualizado.') }}
        remove={() => {
          if (commit({ ...composition, nodes: composition.nodes.filter(({ id }) => id !== node.id),
            edges: composition.edges.filter(({ from, to }) => from !== node.id && to !== node.id) }, 'Nodo y conexiones asociadas eliminados.')) select(null)
        }}
      /></details>}

      {edge ? <details open><summary>Editar conexión seleccionada</summary><EdgeFields key={JSON.stringify(edge)}
        edge={edge} nodes={composition.nodes}
        save={(changes) => { commit({ ...composition, edges: composition.edges.map((item) => item.id === edge.id ? { ...edge, ...changes } : item) }, 'Conexión actualizada.') }}
        remove={() => {
          if (commit({ ...composition, edges: composition.edges.filter(({ id }) => id !== edge.id) }, 'Conexión eliminada.')) select(null)
        }}
      /></details> : composition.nodes.length >= 2 && composition.edges.length < magneticLimits.edges && (
        <details><summary>Nueva conexión</summary><EdgeFields nodes={composition.nodes} save={(fields) => {
          const id = nextId('conexion', composition.edges)
          if (commit({ ...composition, edges: [...composition.edges, { ...fields, id }] }, 'Conexión creada.')) select({ kind: 'edge', id })
        }} /></details>
      )}
    </div>
  )
}
