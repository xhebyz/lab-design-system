import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  importMagneticComposition, magneticAnchor, magneticNodeBounds, magneticNodeShapes, magneticPointFromClient,
  magneticPosition, moveMagneticNode, renderMagneticSvg, routeMagneticEdge, serializeMagneticComposition, validateMagneticComposition,
} from '@seba-araos/brand/trama'
import { TramaMagneticSurface } from '@seba-araos/ui/trama'

const node = (id, type, x, y) => ({
  id, type, position: { x, y }, size: 40, rotation: 0, colorRole: type === 'trama' ? 'ink' : type, label: id,
})
const from = node('A', 'system', 72, 96)
const target = node('B', 'node', 240, 144)
const connection = { id: 'ab', from: 'A', to: 'B', type: 'connection', route: 'orthogonal', directed: true }
const board = {
  id: 'pizarra', schemaVersion: 1, surface: { width: 360, height: 240 }, grid: { step: 24, snap: true, visible: false },
  nodes: [from, target], edges: [connection],
}

test('Magnetic maps letterboxed SVG coordinates, snaps independent of grid visibility and clamps rotated nodes', () => {
  assert.deepEqual(magneticPointFromClient({ x: 190, y: 150 }, { x: 10, y: 20, width: 360, height: 260 }, board.surface),
    { x: 180, y: 120 })
  assert.deepEqual(magneticPosition(from, { x: 89, y: 107 }, board.surface, board.grid), { x: 96, y: 96 })
  assert.deepEqual(magneticPosition(from, { x: 89, y: 107 }, board.surface, board.grid, false), { x: 89, y: 107 })
  const tilted = { ...from, rotation: 45 }
  const moved = { ...tilted, position: magneticPosition(tilted, { x: -3, y: 350 }, board.surface, board.grid) }
  const bounds = magneticNodeBounds(moved)
  assert.ok(bounds.x >= 0 && bounds.y + bounds.height <= board.surface.height)
  const after = moveMagneticNode(board, 'A', { x: 111, y: 120 })
  assert.equal(after.nodes[1], target)
  assert.equal(after.edges, board.edges)
  assert.deepEqual(after.nodes[0].position, { x: 120, y: 120 })
})

test('Magnetic anchors each geometry and routes direct, orthogonal and coincident edges', () => {
  assert.deepEqual(magneticAnchor(from, [1, 0]), { x: 92, y: 96 })
  const triangle = node('T', 'operation', 100, 100)
  assert.deepEqual(magneticAnchor(triangle, [0, -1]), { x: 100, y: 80 })
  assert.deepEqual(magneticAnchor(triangle, [1, 0]), { x: 110, y: 100 })
  assert.deepEqual(magneticAnchor(target, [-1, 0]), { x: 220, y: 144 })
  const glyph = { ...node('logo', 'trama', 100, 100), preset: 'data' }
  assert.equal(magneticNodeShapes(glyph).length, 3)
  assert.equal(magneticAnchor(glyph, [1, 0]).x, 120)
  const route = routeMagneticEdge(connection, from, target)
  assert.deepEqual(route.points, [{ x: 92, y: 96 }, { x: 156, y: 96 }, { x: 156, y: 144 }, { x: 212, y: 144 }])
  assert.deepEqual(route.arrow[0], { x: 220, y: 144 })
  const straight = routeMagneticEdge({ ...connection, route: 'direct', directed: false }, from, target)
  assert.equal(straight.points.length, 2)
  assert.ok(straight.points[0].y > from.position.y)
  const moved = moveMagneticNode(board, 'B', { x: 288, y: 192 })
  assert.notDeepEqual(routeMagneticEdge(connection, from, moved.nodes[1]), route)
  assert.equal(routeMagneticEdge(connection, from, { ...target, position: from.position }).points.length, 0)
})

test('Magnetic validates bounded JSON, links, node references and independent edge IDs', () => {
  assert.deepEqual(importMagneticComposition(serializeMagneticComposition(board)), board)
  for (const invalid of [
    { ...board, schemaVersion: 2 },
    { ...board, nodes: [from, from] },
    { ...board, nodes: [from, { ...target, position: { x: 3, y: 3 } }] },
    { ...board, nodes: [from, { ...target, href: 'javascript:alert(1)' }] },
    { ...board, nodes: [from, { ...target, size: Infinity }] },
    { ...board, edges: [connection, connection] },
    { ...board, edges: [{ ...connection, to: 'missing' }] },
    { ...board, nodes: Array.from({ length: 201 }, () => from) },
  ]) assert.throws(() => validateMagneticComposition(invalid))
  assert.throws(() => importMagneticComposition(' '.repeat(512_001)), /grande/)
})

test('Magnetic exports autonomous, escaped SVG and SSR avoids touching storage', () => {
  const svg = renderMagneticSvg({
    ...board, nodes: [{ ...from, label: '<Sistema>&' }, target], edges: [{ ...connection, type: 'feedback' }],
  }, { labels: true, background: true, theme: 'light' })
  assert.match(svg, /&lt;Sistema&gt;&amp;/)
  assert.match(svg, /stroke-dasharray="6 5"/)
  assert.match(svg, /<rect width="360" height="240" fill="#FFFFFF"/)
  assert.doesNotMatch(svg, /\bid=|href=|url\(|<image/)
  const markup = renderToStaticMarkup(createElement(TramaMagneticSurface, {
    defaultComposition: board, storageKey: 'ssr', storage: { read() { throw Error('SSR read') }, write() { throw Error('SSR write') } },
    defaultSelection: { kind: 'node', id: 'A' },
  }))
  assert.match(markup, /aria-label="Información contextual"/)
  assert.match(markup, /aria-pressed="true">A/)
  assert.match(markup, /aria-hidden="true" focusable="false"/)
  assert.doesNotMatch(markup, /localStorage/)
})
