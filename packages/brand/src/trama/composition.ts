import { tramaColors } from '@seba-araos/tokens/trama'
import { bounds, normalizeViewBox, transformPolygon } from './geometry.js'
import type { Point, Polygon, ViewBox } from './geometry.js'
import { candidateViewBox, fundamentalModule, squareCore } from './symbols.js'

export interface TramaModule {
  id: string
  rotation: number
  offset: number
  scale: number
  translate: Point
  reflectX: boolean
  reflectY: boolean
  color: string
}

export interface TramaCore {
  visible: boolean
  size: number
  color: string
  rotation: number
}

export interface TramaComposition {
  schemaVersion: 1
  modules: readonly TramaModule[]
  core: TramaCore
  rotation: number
}

export function candidateMatrix(): TramaComposition {
  return {
    schemaVersion: 1,
    modules: [0, 90, 180, 270].map((rotation) => ({
      id: `module-${rotation}`, rotation, offset: 0, scale: 1, translate: [0, 0],
      reflectX: false, reflectY: false, color: tramaColors.foreground,
    })),
    core: { visible: true, size: 72, color: tramaColors.core, rotation: 0 },
    rotation: 0,
  }
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new TypeError('Invalid TRAMA object')
  return value as Record<string, unknown>
}

function numeric(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new TypeError('Invalid TRAMA number')
  }
  return value
}

function bool(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new TypeError('Invalid TRAMA boolean')
  return value
}

function color(value: unknown): string {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new TypeError('Invalid TRAMA color')
  return value.toUpperCase()
}

function moduleData(value: unknown): TramaModule {
  const data = record(value)
  if (typeof data.id !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(data.id)) throw new TypeError('Invalid TRAMA module ID')
  if (!Array.isArray(data.translate) || data.translate.length !== 2) throw new TypeError('Invalid TRAMA translation')
  return {
    id: data.id,
    rotation: numeric(data.rotation, -3600, 3600),
    offset: numeric(data.offset, -2048, 2048),
    scale: numeric(data.scale, 0.001, 32),
    translate: [numeric(data.translate[0], -8192, 8192), numeric(data.translate[1], -8192, 8192)],
    reflectX: bool(data.reflectX),
    reflectY: bool(data.reflectY),
    color: color(data.color),
  }
}

export function validateComposition(value: unknown): TramaComposition {
  const data = record(value)
  if (data.schemaVersion !== 1) throw new TypeError('Unsupported TRAMA schema')
  if (!Array.isArray(data.modules) || data.modules.length > 64) throw new TypeError('Invalid TRAMA modules')
  const modules = data.modules.map(moduleData)
  if (new Set(modules.map(({ id }) => id)).size !== modules.length) throw new TypeError('Duplicate TRAMA module ID')
  const core = record(data.core)
  const visible = bool(core.visible)
  if (!visible && modules.length === 0) throw new TypeError('Empty TRAMA composition')
  return {
    schemaVersion: 1,
    modules,
    core: { visible, size: numeric(core.size, 0.001, 2048), color: color(core.color), rotation: numeric(core.rotation, -3600, 3600) },
    rotation: numeric(data.rotation, -3600, 3600),
  }
}

export function importComposition(json: string): TramaComposition {
  if (json.length > 64_000) throw new RangeError('TRAMA document too large')
  return validateComposition(JSON.parse(json))
}

export function serializeComposition(composition: TramaComposition): string {
  return JSON.stringify(validateComposition(composition), null, 2) + '\n'
}

export interface TramaShape {
  points: Polygon
  color: string
}

export function compositionShapes(input: TramaComposition): TramaShape[] {
  const { modules, core, rotation } = validateComposition(input)
  const base = fundamentalModule()
  const shapes = modules.map((module) => {
    const reflected = transformPolygon(base, { scale: module.scale, reflectX: module.reflectX, reflectY: module.reflectY })
    const separated = transformPolygon(reflected, { translation: [0, -module.offset] })
    const placed = transformPolygon(separated, { rotation: module.rotation, translation: module.translate })
    return { points: transformPolygon(placed, { rotation }), color: module.color }
  })
  if (core.visible) shapes.push({ points: transformPolygon(squareCore(core.size), { rotation: core.rotation + rotation }), color: core.color })
  return shapes
}

function svgPolygon({ points, color }: TramaShape) {
  const vertices = points.map(([x, y]) => `${Number(x.toFixed(9))},${Number(y.toFixed(9))}`).join(' ')
  return `  <polygon fill="${color}" points="${vertices}"/>`
}

export type TramaFrame = 'fit' | 'canonical' | 'common'

export interface TramaExportOptions {
  padding?: number
  frame?: TramaFrame
}

export function compositionBounds(composition: TramaComposition): ViewBox {
  return bounds(compositionShapes(composition).map(({ points }) => points))
}

export function compositionViewBox(
  shapes: readonly TramaShape[], { padding = 0, frame = 'fit' }: TramaExportOptions = {},
): ViewBox {
  const box = normalizeViewBox(bounds(shapes.map(({ points }) => points)), padding)
  if (frame === 'fit') return box
  const viewBox: ViewBox = frame === 'canonical' ? candidateViewBox : [-400, -400, 800, 800]
  const [x, y, width, height] = box
  const [left, top, frameWidth, frameHeight] = viewBox
  if (x < left || y < top || x + width > left + frameWidth || y + height > top + frameHeight) {
    throw new RangeError(`TRAMA composition exceeds the ${frame} frame`)
  }
  return viewBox
}

export function renderShapesSvg(
  shapes: readonly TramaShape[],
  options: TramaExportOptions = {},
): string {
  const viewBox = compositionViewBox(shapes, options)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.join(' ')}">\n${shapes.map(svgPolygon).join('\n')}\n</svg>\n`
}

export function renderCompositionSvg(composition: TramaComposition, options: TramaExportOptions = {}): string {
  return renderShapesSvg(compositionShapes(composition), options)
}
