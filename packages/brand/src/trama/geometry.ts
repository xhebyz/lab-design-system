export type Point = readonly [number, number]
export type Polygon = readonly Point[]
export type ViewBox = readonly [number, number, number, number]

export interface TramaTransform {
  rotation?: number
  translation?: Point
  scale?: number
  reflectX?: boolean
  reflectY?: boolean
}

export function transformPolygon(points: Polygon, options: TramaTransform = {}): Polygon {
  const { rotation = 0, translation = [0, 0], scale = 1, reflectX = false, reflectY = false } = options
  const angle = (rotation % 360) * Math.PI / 180
  // Exact coefficients at right angles preserve the candidate grid.
  const quarterTurn = (rotation % 360 + 360) % 360 / 90
  const cosine = Number.isInteger(quarterTurn) ? [1, 0, -1, 0][quarterTurn] : Math.cos(angle)
  const sine = Number.isInteger(quarterTurn) ? [0, 1, 0, -1][quarterTurn] : Math.sin(angle)
  const sx = reflectX ? -scale : scale
  const sy = reflectY ? -scale : scale

  return points.map(([x, y]) => [
    x * sx * cosine - y * sy * sine + translation[0],
    x * sx * sine + y * sy * cosine + translation[1],
  ])
}

export function bounds(polygons: readonly Polygon[]): ViewBox {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const polygon of polygons) {
    for (const [x, y] of polygon) {
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  }
  if (left === Infinity) throw new RangeError('TRAMA requires at least one visible polygon')
  return [left, top, right - left, bottom - top]
}

export function normalizeViewBox(box: ViewBox, padding = 0): ViewBox {
  if (!Number.isFinite(padding) || padding < 0) throw new RangeError('Invalid TRAMA padding')
  const [x, y, width, height] = box
  const left = Math.floor(x - padding)
  const top = Math.floor(y - padding)
  return [left, top, Math.ceil(x + width + padding) - left, Math.ceil(y + height + padding) - top]
}
