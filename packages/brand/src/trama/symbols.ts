import type { Polygon, ViewBox } from './geometry.js'

// Candidate from docs/trama/reference/trama-personal.svg. SVG coordinates, y down.
export const candidateViewBox: ViewBox = [-360, -360, 720, 720]

export function fundamentalModule(): Polygon {
  return [
    [-56, -322], [56, -322], [56, -256], [124, -256], [124, -189], [62, -189],
    [62, -154], [103, -154], [103, -145], [20, -63], [15, -63], [15, -249],
    [-15, -249], [-15, -63], [-20, -63], [-103, -145], [-103, -154], [-62, -154],
    [-62, -189], [-124, -189], [-124, -256], [-56, -256],
  ]
}

export function squareCore(size: number): Polygon {
  const half = size / 2
  return [[-half, -half], [half, -half], [half, half], [-half, half]]
}
