import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  bounds, candidateMatrix, candidateViewBox, compositionShapes, fundamentalModule, importComposition,
  normalizeViewBox, renderCompositionSvg, serializeComposition, squareCore, transformPolygon,
} from '../packages/brand/dist/trama/index.js'

const reference = readFileSync(new URL('../docs/trama/reference/trama-personal.svg', import.meta.url), 'utf8')

test('the candidate retains the exact vertices, longitudinal incision and square core', () => {
  // Expand the candidate's M/H/V/L commands independently of the engine.
  const path = reference.match(/<path[^>]+d="(M[^"]+)"/)[1]
  let x = 0
  let y = 0
  const points = [...path.matchAll(/([MHVL])([^MHVLZ]+)/g)].map(([, command, values]) => {
    const [a, b] = values.trim().split(/\s+/).map(Number)
    if (command !== 'V') x = a
    if (command === 'V') y = a
    if (command === 'M' || command === 'L') y = b
    return [x, y]
  })
  assert.deepEqual(fundamentalModule(), points)
  assert.deepEqual(bounds([points]), [-124, -322, 248, 259])
  assert.deepEqual(points.slice(10, 14), [[15, -63], [15, -249], [-15, -249], [-15, -63]])
  assert.deepEqual(squareCore(72), [[-36, -36], [36, -36], [36, 36], [-36, 36]])
  assert.ok(reference.includes('x="-36" y="-36" width="72" height="72" fill="#C7F36B"'))
})

test('the matrix reconstructs four exact quarter turns around the core', () => {
  const [north, east, south, west, core] = compositionShapes(candidateMatrix())
  const base = fundamentalModule()
  assert.deepEqual(north.points, base)
  assert.deepEqual(east.points, base.map(([x, y]) => [-y, x]))
  assert.deepEqual(south.points, base.map(([x, y]) => [-x, -y]))
  assert.deepEqual(west.points, base.map(([x, y]) => [y, -x]))
  assert.deepEqual(core.points, squareCore(72))
  assert.deepEqual(bounds([north, east, south, west, core].map(({ points }) => points)), [-322, -322, 644, 644])
})

test('transforms preserve order and separation follows each module axis', () => {
  assert.deepEqual(transformPolygon([[2, 3]], { reflectX: true }), [[-2, 3]])
  assert.deepEqual(transformPolygon([[2, 3]], { reflectY: true }), [[2, -3]])
  assert.deepEqual(transformPolygon([[2, 3]], { scale: 2, rotation: 90, translation: [10, 20] }), [[4, 24]])
  const matrix = candidateMatrix()
  const shapes = compositionShapes({ ...matrix, modules: matrix.modules.map((m) => ({ ...m, offset: 10 })) })
  assert.deepEqual(bounds([shapes[0].points]), [-124, -332, 248, 259])
  assert.deepEqual(bounds([shapes[1].points]), [73, -124, 259, 248])
})

test('the SVG is deterministic and fits transformed variants without clipping', () => {
  const matrix = candidateMatrix()
  const svg = renderCompositionSvg(matrix, { frame: 'canonical' })
  assert.equal(svg, renderCompositionSvg(importComposition(serializeComposition(matrix)), { frame: 'canonical' }))
  assert.ok(svg.includes(`viewBox="${candidateViewBox.join(' ')}"`))
  assert.equal((svg.match(/<polygon/g) ?? []).length, 5)
  assert.doesNotMatch(svg, /<image|\bid=/)
  const large = { ...matrix, rotation: 45, modules: matrix.modules.map((m) => ({ ...m, offset: 240 })) }
  assert.throws(() => renderCompositionSvg(large, { frame: 'canonical' }), RangeError)
  const polygons = compositionShapes(large).map(({ points }) => points)
  const [x, y, width, height] = normalizeViewBox(bounds(polygons), 16)
  assert.ok(renderCompositionSvg(large, { padding: 16 }).includes(`viewBox="${x} ${y} ${width} ${height}"`))
  for (const [px, py] of polygons.flat()) {
    assert.ok(px >= x + 16 && px <= x + width - 16 && py >= y + 16 && py <= y + height - 16)
  }
})

test('schema validation rejects bad versions, duplicate IDs and SVG injection', () => {
  const matrix = candidateMatrix()
  const first = matrix.modules[0]
  assert.deepEqual(importComposition(serializeComposition(matrix)), matrix)
  assert.throws(() => importComposition(' '.repeat(64_001)), RangeError)
  assert.throws(() => importComposition('{"schemaVersion":2}'), /schema/)
  for (const amendment of [{ color: 'url(#external)' }, { scale: 0 }, { rotation: Infinity }, { translate: [0] }]) {
    assert.throws(() => serializeComposition({ ...matrix, modules: [{ ...first, ...amendment }] }), TypeError)
  }
  assert.throws(() => serializeComposition({ ...matrix, modules: [first, first] }), /Duplicate/)
  assert.throws(() => serializeComposition({ ...matrix, modules: [], core: { ...matrix.core, visible: false } }), /Empty/)
})

function edges(polygon) {
  return polygon.map((point, index) => [point, polygon[(index + 1) % polygon.length]])
}

function cross([ax, ay], [bx, by], [px, py]) {
  return (bx - ax) * (py - ay) - (by - ay) * (px - ax)
}

function intersects([a, b], [c, d]) {
  if ([0, 1].some((axis) => Math.max(a[axis], b[axis]) < Math.min(c[axis], d[axis])
    || Math.max(c[axis], d[axis]) < Math.min(a[axis], b[axis]))) return false
  return cross(a, b, c) * cross(a, b, d) <= 0 && cross(c, d, a) * cross(c, d, b) <= 0
}

function contains(polygon, [x, y]) {
  return edges(polygon).reduce((inside, [[ax, ay], [bx, by]]) => (
    (ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay) ? !inside : inside
  ), false)
}

test('the candidate modules and core have disjoint contours and interiors', () => {
  const shapes = compositionShapes(candidateMatrix())
  for (const [index, { points }] of shapes.entries()) {
    for (const other of shapes.slice(index + 1)) {
      assert.ok(!edges(points).some((line) => edges(other.points).some((edge) => intersects(line, edge))))
      assert.ok(!contains(points, other.points[0]) && !contains(other.points, points[0]))
    }
  }
})

test('the seven public presets fit the common frame and have no unintended contour overlap', async () => {
  const { getTramaPreset, tramaPresets, compositionBounds } = await import('@seba-araos/brand/trama')
  const signatures = new Set()
  for (const name of tramaPresets) {
    const preset = getTramaPreset(name)
    const shapes = compositionShapes(preset)
    signatures.add(JSON.stringify(shapes.map(({ points }) => points)))
    assert.doesNotThrow(() => renderCompositionSvg(preset, { frame: 'common' }))
    assert.deepEqual(compositionBounds(preset), bounds(shapes.map(({ points }) => points)))
    for (const [index, { points }] of shapes.entries()) {
      for (const other of shapes.slice(index + 1)) {
        assert.ok(!edges(points).some((line) => edges(other.points).some((edge) => intersects(line, edge))), name)
        assert.ok(!contains(points, other.points[0]) && !contains(other.points, points[0]), name)
      }
    }
  }
  assert.equal(signatures.size, 7)
  assert.deepEqual(getTramaPreset('personal'), candidateMatrix())
})
