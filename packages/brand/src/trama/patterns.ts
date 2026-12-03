import { compositionShapes, renderShapesSvg, validateComposition } from './composition.js'
import type { TramaComposition, TramaShape } from './composition.js'
import { bounds, transformPolygon } from './geometry.js'
import { getTramaPreset, transformTramaComposition } from './presets.js'
import type { TramaAppearance } from './presets.js'

const patternDefaults = {
  linear: { rows: 1, columns: 8 },
  alternate: { alternateRotation: 180 },
  diagonal: { rotation: 45, rowOffset: 0.35 },
  interlock: { alternateRotation: 180, alternateReflection: 'x', rowOffset: 0.5 },
  offset: { rowOffset: 0.5, columnOffset: 0.15 },
  radial: { layout: 'radial', rows: 1, columns: 8 },
  identity: { columns: 4, rows: 2 },
} as const

export type TramaPatternPreset = keyof typeof patternDefaults
export const tramaPatternPresets = Object.freeze(Object.keys(patternDefaults) as TramaPatternPreset[])

export interface TramaPatternOptions {
  rows: number
  columns: number
  /** Spacing between bounding circles, in composition units. */
  spacing: number
  layout: 'grid' | 'radial'
  rotation: number
  alternateRotation: number
  alternateReflection: 'none' | 'x' | 'y'
  /** Fractions of pitch added per row along x and per column along y. */
  rowOffset: number
  columnOffset: number
  colors: readonly string[]
}

export interface TramaPatternComposition extends TramaPatternOptions {
  schemaVersion: 1
  kind: 'trama-pattern'
  source: TramaComposition
}

function numberIn(value: number, min: number, max: number, integer = false) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new RangeError('Invalid TRAMA pattern dimension')
  }
  return value
}

export function validatePattern(value: unknown): TramaPatternComposition {
  if (typeof value !== 'object' || value === null) throw new TypeError('Invalid TRAMA pattern')
  const input = value as TramaPatternComposition
  if (input.schemaVersion !== 1 || input.kind !== 'trama-pattern') throw new TypeError('Unsupported TRAMA pattern schema')
  const source = validateComposition(input.source)
  const rows = numberIn(input.rows, 1, 32, true)
  const columns = numberIn(input.columns, 1, 32, true)
  if (rows * columns > 256 || rows * columns * (source.modules.length + Number(source.core.visible)) > 2048) {
    throw new RangeError('TRAMA pattern exceeds the shape budget')
  }
  if (input.layout !== 'grid' && input.layout !== 'radial') throw new TypeError('Invalid TRAMA pattern layout')
  if (input.alternateReflection !== 'none' && input.alternateReflection !== 'x' && input.alternateReflection !== 'y') {
    throw new TypeError('Invalid TRAMA pattern reflection')
  }
  if (!Array.isArray(input.colors) || input.colors.length > 8
    || input.colors.some((color) => typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color))) {
    throw new TypeError('Invalid TRAMA pattern colors')
  }
  return {
    schemaVersion: 1, kind: 'trama-pattern', source, rows, columns, layout: input.layout,
    spacing: numberIn(input.spacing, 0, 4096),
    rotation: numberIn(input.rotation, -3600, 3600),
    alternateRotation: numberIn(input.alternateRotation, -3600, 3600),
    alternateReflection: input.alternateReflection,
    rowOffset: numberIn(input.rowOffset, -0.9, 0.9),
    columnOffset: numberIn(input.columnOffset, -0.9, 0.9),
    colors: input.colors.map((color) => color.toUpperCase()),
  }
}

export function createTramaPattern(
  preset: TramaPatternPreset = 'linear', options: Partial<TramaPatternOptions> = {}, source?: TramaComposition,
): TramaPatternComposition {
  if (!Object.hasOwn(patternDefaults, preset)) throw new TypeError('Unknown TRAMA pattern preset')
  return validatePattern({
    schemaVersion: 1, kind: 'trama-pattern',
    source: source ?? getTramaPreset(preset === 'identity' ? 'personal' : 'unit', { rotation: 0 }),
    rows: 3, columns: 6, spacing: 8, layout: 'grid', rotation: 0, alternateRotation: 0,
    alternateReflection: 'none', rowOffset: 0, columnOffset: 0, colors: [],
    ...patternDefaults[preset], ...options,
  })
}

export function styleTramaPattern(input: TramaPatternComposition, appearance: TramaAppearance): TramaPatternComposition {
  const pattern = validatePattern(input)
  return {
    ...pattern,
    source: transformTramaComposition(pattern.source, appearance),
    colors: appearance.monochrome || appearance.color ? [] : pattern.colors,
  }
}

export function patternShapes(input: TramaPatternComposition): TramaShape[] {
  const pattern = validatePattern(input)
  const source = compositionShapes(pattern.source)
  const [left, top, width, height] = bounds(source.map(({ points }) => points))
  const centered = source.map((shape) => ({
    ...shape,
    points: transformPolygon(shape.points, { translation: [-left - width / 2, -top - height / 2] }),
  }))
  let size = 0
  for (const shape of centered) {
    for (const [x, y] of shape.points) size = Math.max(size, 2 * Math.hypot(x, y))
  }
  const radialPitch = size + pattern.spacing
  // Fit both checkerboard orientations. A sheared grid remains non-overlapping
  // if the shift is applied on one axis; dual shear uses the circumscribed pitch.
  const cellRotation = (alternate: boolean) => ({
    rotation: pattern.rotation + (alternate ? pattern.alternateRotation : 0),
    reflectX: alternate && pattern.alternateReflection === 'x',
    reflectY: alternate && pattern.alternateReflection === 'y',
  })
  const cells = [false, true].map((alternate) => centered.map((shape) => ({
    ...shape, points: transformPolygon(shape.points, cellRotation(alternate)),
  })))
  const halfExtent = (axis: 0 | 1) => Math.max(...cells.flat().flatMap(({ points }) => points.map((p) => Math.abs(p[axis]))))
  const shear = pattern.rowOffset !== 0 && pattern.columnOffset !== 0
  const pitchX = (shear ? size / (1 - Math.abs(pattern.rowOffset)) : 2 * halfExtent(0)) + pattern.spacing
  const pitchY = (shear ? size / (1 - Math.abs(pattern.columnOffset)) : 2 * halfExtent(1)) + pattern.spacing
  const startRadius = pattern.columns > 1 ? radialPitch / (2 * Math.sin(Math.PI / pattern.columns)) : 0
  const shapes: TramaShape[] = []
  for (let row = 0; row < pattern.rows; row++) {
    for (let column = 0; column < pattern.columns; column++) {
      const index = row * pattern.columns + column
      const alternate = (row + column) % 2 === 1
      const angle = column * 360 / pattern.columns
      const radius = startRadius + row * radialPitch
      const [translation] = pattern.layout === 'radial'
        ? transformPolygon([[0, -radius]], { rotation: angle })
        : [[(column + row * pattern.rowOffset) * pitchX, (row + column * pattern.columnOffset) * pitchY] as const]
      const color = pattern.colors[index % pattern.colors.length]
      for (const [shapeIndex, shape] of cells[Number(alternate)].entries()) {
        const isCore = pattern.source.core.visible && shapeIndex === centered.length - 1
        shapes.push({
          points: transformPolygon(shape.points, { rotation: pattern.layout === 'radial' ? angle : 0, translation }),
          color: isCore ? shape.color : color ?? shape.color,
        })
      }
    }
  }
  return shapes
}

export function renderPatternSvg(pattern: TramaPatternComposition, padding = 8) {
  return renderShapesSvg(patternShapes(pattern), { padding })
}

export function serializePattern(pattern: TramaPatternComposition): string {
  return JSON.stringify(validatePattern(pattern), null, 2) + '\n'
}

export function importPattern(json: string): TramaPatternComposition {
  if (json.length > 64_000) throw new RangeError('TRAMA document too large')
  return validatePattern(JSON.parse(json))
}

export function importTramaDesign(json: string): TramaComposition | TramaPatternComposition {
  if (json.length > 64_000) throw new RangeError('TRAMA document too large')
  const data: unknown = JSON.parse(json)
  return typeof data === 'object' && data !== null && 'kind' in data ? validatePattern(data) : validateComposition(data)
}
