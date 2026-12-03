import { tramaPresets } from '../presets.js'
import type { TramaPreset } from '../presets.js'
import { magneticNodeBounds } from './geometry.js'

export type MagneticNodeType = 'system' | 'operation' | 'node' | 'trama'
export type MagneticEdgeType = 'connection' | 'feedback'
export type MagneticColorRole = 'system' | 'node' | 'operation' | 'ink'

export interface MagneticPosition { x: number; y: number }
export interface MagneticViewport { width: number; height: number }
export interface MagneticGrid { step: number; visible: boolean; snap: boolean }
export type MagneticSelection = { kind: 'node' | 'edge'; id: string } | null
type Metadata = Readonly<Record<string, string>>

export interface MagneticNode {
  id: string
  type: MagneticNodeType
  position: MagneticPosition
  size: number
  rotation: number
  label: string
  description?: string
  colorRole: MagneticColorRole
  preset?: TramaPreset
  href?: string
  metadata?: Metadata
}

export interface MagneticEdge {
  id: string
  from: string
  to: string
  type: MagneticEdgeType
  route: 'direct' | 'orthogonal'
  directed?: boolean
  label?: string
}

export interface MagneticComposition {
  schemaVersion: 1
  id: string
  surface: MagneticViewport
  grid: MagneticGrid
  nodes: readonly MagneticNode[]
  edges: readonly MagneticEdge[]
  metadata?: Metadata
}

export const magneticNodeTypes = ['system', 'operation', 'node', 'trama'] as const
export const magneticEdgeTypes = ['connection', 'feedback'] as const
export const magneticLimits = Object.freeze({ nodes: 200, edges: 600, jsonLength: 512_000 })

export function magneticColorRole(type: MagneticNodeType): MagneticColorRole {
  return type === 'trama' ? 'ink' : type
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || !value || Array.isArray(value)) throw new TypeError('Objeto Magnetic inválido')
  return value as Record<string, unknown>
}

function enumValue<T extends string>(values: readonly T[], value: unknown): T {
  const match = values.find((item) => item === value)
  if (match === undefined) throw new TypeError('Tipo Magnetic desconocido')
  return match
}

function string(value: unknown, max: number, optional = false): string {
  if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())
    || [...value].some((character) => {
      const code = character.codePointAt(0)!
      return (code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 0xfffe || code === 0xffff
    })) {
    throw new TypeError('Texto Magnetic inválido')
  }
  return value
}

function id(value: unknown): string {
  const text = string(value, 64)
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(text)) throw new TypeError('Identificador Magnetic inválido')
  return text
}

function numeric(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new RangeError('Coordenada o dimensión Magnetic fuera de rango')
  }
  return value
}

function boolean(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new TypeError('Estado Magnetic inválido')
  return value
}

function metadata(value: unknown): Metadata {
  const pairs = Object.entries(record(value))
  if (pairs.length > 16) throw new RangeError('Demasiados metadatos Magnetic')
  return Object.fromEntries(pairs.map(([key, entry]) => [id(key), string(entry, 240, true)]))
}

function href(value: unknown): string {
  const text = string(value, 512)
  if (!/^(?:https?:\/\/[^/]|mailto:[^\s]+|\/(?!\/)|#)/i.test(text) || /[\\\s]/.test(text)) {
    throw new TypeError('Enlace Magnetic inválido')
  }
  return text
}

function parseNode(value: unknown, surface: MagneticViewport): MagneticNode {
  const node = record(value)
  const position = record(node.position)
  const type = enumValue(magneticNodeTypes, node.type)
  if (node.preset !== undefined && type !== 'trama') throw new TypeError('El preset requiere un nodo TRAMA')
  return {
    id: id(node.id),
    type,
    position: { x: numeric(position.x, 0, surface.width), y: numeric(position.y, 0, surface.height) },
    size: numeric(node.size, 16, Math.min(240, surface.width / 2, surface.height / 2)),
    rotation: numeric(node.rotation, -3600, 3600),
    label: string(node.label, 100),
    colorRole: enumValue(['system', 'node', 'operation', 'ink'], node.colorRole),
    ...(node.preset !== undefined && { preset: enumValue(tramaPresets, node.preset) }),
    ...(node.description !== undefined && { description: string(node.description, 600, true) }),
    ...(node.href !== undefined && { href: href(node.href) }),
    ...(node.metadata !== undefined && { metadata: metadata(node.metadata) }),
  }
}

function parseEdge(value: unknown): MagneticEdge {
  const edge = record(value)
  return {
    id: id(edge.id), from: id(edge.from), to: id(edge.to),
    type: enumValue(magneticEdgeTypes, edge.type),
    route: enumValue(['direct', 'orthogonal'], edge.route),
    ...(edge.directed !== undefined && { directed: boolean(edge.directed) }),
    ...(edge.label !== undefined && { label: string(edge.label, 100, true) }),
  }
}

export function validateMagneticComposition(value: unknown): MagneticComposition {
  const input = record(value)
  if (input.schemaVersion !== 1) throw new TypeError('Versión de Magnetic incompatible')
  const rawSurface = record(input.surface)
  const rawGrid = record(input.grid)
  const surface = { width: numeric(rawSurface.width, 160, 4096), height: numeric(rawSurface.height, 160, 4096) }
  if (!Array.isArray(input.nodes) || !Array.isArray(input.edges)
    || input.nodes.length > magneticLimits.nodes || input.edges.length > magneticLimits.edges) {
    throw new RangeError('La composición excede los límites de Magnetic')
  }

  const nodes = Array.from(input.nodes, (node) => parseNode(node, surface))
  const edges = Array.from(input.edges, parseEdge)
  const nodeIds = new Set(nodes.map((node) => node.id))
  if (nodeIds.size !== nodes.length || new Set(edges.map((edge) => edge.id)).size !== edges.length) {
    throw new TypeError('Identificadores Magnetic duplicados')
  }
  if (edges.some(({ from, to }) => from === to || !nodeIds.has(from) || !nodeIds.has(to))) {
    throw new TypeError('Referencia de conexión Magnetic inválida')
  }
  for (const node of nodes) {
    const box = magneticNodeBounds(node)
    if (box.x < -1e-7 || box.y < -1e-7 || box.x + box.width > surface.width + 1e-7 || box.y + box.height > surface.height + 1e-7) {
      throw new RangeError('Figura Magnetic fuera de la superficie')
    }
  }
  const result: MagneticComposition = {
    schemaVersion: 1, id: id(input.id), surface,
    grid: { step: numeric(rawGrid.step, 4, 256), visible: boolean(rawGrid.visible), snap: boolean(rawGrid.snap) },
    nodes, edges,
    ...(input.metadata !== undefined && { metadata: metadata(input.metadata) }),
  }
  if (JSON.stringify(result).length + 1 > magneticLimits.jsonLength) throw new RangeError('El documento Magnetic es demasiado grande')
  return result
}

export function importMagneticComposition(json: string): MagneticComposition {
  if (json.length > magneticLimits.jsonLength) throw new RangeError('El documento Magnetic es demasiado grande')
  return validateMagneticComposition(JSON.parse(json))
}

export function serializeMagneticComposition(composition: MagneticComposition): string {
  // Compact output keeps every valid bounded composition importable.
  return JSON.stringify(validateMagneticComposition(composition)) + '\n'
}
