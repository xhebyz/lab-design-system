// Geometry review and internal tests. Package consumers use ./trama.
export { bounds, normalizeViewBox, transformPolygon } from './geometry.js'
export type { Point, Polygon, TramaTransform, ViewBox } from './geometry.js'
export { candidateViewBox, fundamentalModule, squareCore } from './symbols.js'
export {
  candidateMatrix, compositionShapes, importComposition, renderCompositionSvg, serializeComposition, validateComposition,
} from './composition.js'
export type { TramaComposition, TramaCore, TramaModule, TramaShape } from './composition.js'
