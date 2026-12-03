import { bounds, transformPolygon } from '../geometry.js'
import type { Point, Polygon } from '../geometry.js'
import { compositionShapes } from '../composition.js'
import { getTramaPreset } from '../presets.js'
import type { TramaShape } from '../composition.js'
import type { TramaPreset } from '../presets.js'
import type { MagneticComposition, MagneticEdge, MagneticGrid, MagneticNode, MagneticPosition, MagneticViewport } from './model.js'

export interface MagneticRect { x: number; y: number; width: number; height: number }

const specimens = new Map<TramaPreset, { shapes: TramaShape[]; outline: Polygon }>()

function specimen(preset: TramaPreset) {
  const stored = specimens.get(preset)
  if (stored) return stored
  const raw = compositionShapes(getTramaPreset(preset))
  const [left, top, width, height] = bounds(raw.map(({ points }) => points))
  const scale = 1 / Math.max(width, height)
  const translation: Point = [-(left + width / 2) * scale, -(top + height / 2) * scale]
  const shapes = raw.map(({ points, color }) => ({ color, points: transformPolygon(points, { scale, translation }) }))
  const result = { shapes, outline: rectangle(width * scale / 2, height * scale / 2) }
  specimens.set(preset, result)
  return result
}

function rectangle(x: number, y: number): Polygon {
  return [[-x, -y], [x, -y], [x, y], [-x, y]]
}

function outline(node: MagneticNode): Polygon {
  if (node.type === 'operation') return [[0, -0.5], [0.5, 0.5], [-0.5, 0.5]]
  if (node.type === 'trama') return specimen(node.preset ?? 'unit').outline
  return rectangle(0.5, 0.5)
}

function rotatedOutline(node: MagneticNode): Polygon {
  return transformPolygon(outline(node), { scale: node.size, rotation: node.rotation })
}

export function magneticNodeBounds(node: MagneticNode): MagneticRect {
  const { x, y } = node.position
  if (node.type === 'node') return { x: x - node.size / 2, y: y - node.size / 2, width: node.size, height: node.size }
  const [left, top, width, height] = bounds([rotatedOutline(node)])
  return { x: x + left, y: y + top, width, height }
}

export function magneticNodeShapes(node: MagneticNode): readonly TramaShape[] {
  if (node.type === 'trama') return specimen(node.preset ?? 'unit').shapes
  if (node.type === 'node') return []
  return [{ points: outline(node), color: '' }]
}

function axisPosition(value: number, min: number, max: number, step: number, snap: boolean) {
  if (snap) {
    const first = Math.ceil(min / step)
    const last = Math.floor(max / step)
    if (first <= last) return Math.min(last, Math.max(first, Math.round(value / step))) * step
  }
  return Math.min(max, Math.max(min, value))
}

export function magneticPosition(
  node: MagneticNode, position: MagneticPosition, surface: MagneticViewport, grid: MagneticGrid, snap = grid.snap,
): MagneticPosition {
  if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) throw new RangeError('Posición Magnetic inválida')
  const rect = magneticNodeBounds(node)
  const x = rect.x - node.position.x
  const y = rect.y - node.position.y
  return {
    x: axisPosition(position.x, -x, surface.width - x - rect.width, grid.step, snap),
    y: axisPosition(position.y, -y, surface.height - y - rect.height, grid.step, snap),
  }
}

export function moveMagneticNode(composition: MagneticComposition, id: string, position: MagneticPosition, snap?: boolean) {
  return {
    ...composition,
    nodes: composition.nodes.map((node) => node.id === id
      ? { ...node, position: magneticPosition(node, position, composition.surface, composition.grid, snap) }
      : node),
  }
}

/** Inverse mapping of SVG preserveAspectRatio="xMidYMid meet". */
export function magneticPointFromClient(point: MagneticPosition, rect: MagneticRect, surface: MagneticViewport): MagneticPosition {
  const scale = Math.min(rect.width / surface.width, rect.height / surface.height)
  if (!(scale > 0)) throw new RangeError('Viewport Magnetic vacío')
  return {
    x: (point.x - rect.x - (rect.width - surface.width * scale) / 2) / scale,
    y: (point.y - rect.y - (rect.height - surface.height * scale) / 2) / scale,
  }
}

function cross([x, y]: Point, [u, v]: Point) { return x * v - y * u }

export function magneticAnchor(node: MagneticNode, direction: Point): MagneticPosition {
  const magnitude = Math.hypot(...direction)
  if (magnitude < 1e-9) return node.position
  const unit: Point = [direction[0] / magnitude, direction[1] / magnitude]
  let radius = node.size / 2
  if (node.type !== 'node') {
    const polygon = rotatedOutline(node)
    radius = Infinity
    for (const [index, start] of polygon.entries()) {
      const end = polygon[(index + 1) % polygon.length]
      const side: Point = [end[0] - start[0], end[1] - start[1]]
      const denominator = cross(unit, side)
      if (Math.abs(denominator) < 1e-9) continue
      const ray = cross(start, side) / denominator
      const edge = cross(start, unit) / denominator
      if (ray >= 0 && edge >= -1e-9 && edge <= 1 + 1e-9) radius = Math.min(radius, ray)
    }
    if (radius === Infinity) return node.position
  }
  return { x: node.position.x + unit[0] * radius, y: node.position.y + unit[1] * radius }
}

export interface MagneticRoute {
  points: readonly MagneticPosition[]
  arrow?: readonly MagneticPosition[]
  label: MagneticPosition
}

export function routeMagneticEdge(edge: MagneticEdge, from: MagneticNode, to: MagneticNode): MagneticRoute {
  const dx = to.position.x - from.position.x
  const dy = to.position.y - from.position.y
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const sign = Math.sign(horizontal ? dx : dy) || 1
  const [u, v] = edge.route === 'direct' ? [dx, dy] : horizontal ? [sign, 0] : [0, sign]
  const start = magneticAnchor(from, [u, v])
  const target = magneticAnchor(to, [-u, -v])
  const length = Math.hypot(u, v)
  // Suppress reversed and zero-length paths for coincident/overlapping ports.
  if (length < 1e-9 || (target.x - start.x) * u + (target.y - start.y) * v <= 1e-9) {
    return { points: [], label: from.position }
  }
  const x = (start.x + target.x) / 2
  const y = (start.y + target.y) / 2
  const points = edge.route === 'direct' ? [start, target] : horizontal
    ? [start, { x, y: start.y }, { x, y: target.y }, target]
    : [start, { x: start.x, y }, { x: target.x, y }, target]
  if (!edge.directed) return { points, label: { x, y } }

  const ux = u / length
  const uy = v / length
  const end = points[points.length - 2]
  const size = Math.min(8, Math.hypot(target.x - end.x, target.y - end.y) / 2)
  const base = { x: target.x - ux * size, y: target.y - uy * size }
  points[points.length - 1] = base
  return {
    points, label: { x, y },
    arrow: [target, { x: base.x - uy * size / 2, y: base.y + ux * size / 2 },
      { x: base.x + uy * size / 2, y: base.y - ux * size / 2 }],
  }
}

export function magneticPointList(points: readonly MagneticPosition[]): string {
  return points.map(({ x, y }) => `${+x.toFixed(4)},${+y.toFixed(4)}`).join(' ')
}

export function magneticPolygonList(points: Polygon): string {
  return magneticPointList(points.map(([x, y]) => ({ x, y })))
}
