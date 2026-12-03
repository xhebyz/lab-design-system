import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  compositionViewBox, createTramaPattern, getTramaPreset, importPattern, importTramaDesign, patternShapes,
  renderPatternSvg, serializePattern, styleTramaPattern, tramaPatternPresets,
} from '@seba-araos/brand/trama'
import { TramaPattern } from '@seba-araos/ui/trama'

test('seven pattern presets have distinct geometry and deterministic autonomous export', () => {
  const geometry = new Set()
  for (const name of tramaPatternPresets) {
    const pattern = createTramaPattern(name)
    const shapes = patternShapes(pattern)
    assert.equal(shapes.length, pattern.rows * pattern.columns * (pattern.source.modules.length + Number(pattern.source.core.visible)))
    geometry.add(JSON.stringify(shapes.map(({ points }) => points)))
    const [x, y, w, h] = compositionViewBox(shapes, { padding: 8 })
    for (const [px, py] of shapes.flatMap(({ points }) => points)) {
      assert.ok(px >= x && px <= x + w && py >= y && py <= y + h)
    }
    const svg = renderPatternSvg(pattern)
    assert.equal(svg, renderPatternSvg(importPattern(serializePattern(pattern))))
    assert.doesNotMatch(svg, /href=|url\(|<image|\bid=/)
  }
  assert.equal(geometry.size, 7)
})

test('grid supports simultaneous axis offsets, alternate reflection and coloring while preserving cores', () => {
  const identity = getTramaPreset('data')
  const pattern = createTramaPattern('offset', {
    rows: 2, columns: 2, spacing: 12, colors: ['#658BE5', '#A18BDA'], alternateReflection: 'y',
  }, identity)
  const cells = patternShapes(pattern)
  assert.deepEqual(cells.map(({ color }) => color), [
    '#658BE5', '#658BE5', '#C7F36B', '#A18BDA', '#A18BDA', '#C7F36B',
    '#658BE5', '#658BE5', '#C7F36B', '#A18BDA', '#A18BDA', '#C7F36B',
  ])
  const [origin, right, lower] = [cells[2], cells[5], cells[8]].map(({ points }) => points[0])
  assert.ok(right[0] > origin[0] && right[1] > origin[1])
  assert.ok(lower[0] > origin[0] && lower[1] > right[1])
  const mirror = createTramaPattern('linear', { rows: 1, columns: 2, alternateReflection: 'y' })
  const [first, second] = patternShapes(mirror)
  assert.equal(first.points[0][1], -second.points[0][1])
  const monochrome = styleTramaPattern(pattern, { theme: 'light', monochrome: true })
  assert.ok(patternShapes(monochrome).every(({ color }) => color === '#131820'))
})

test('radial layout separates ring centers and validates imports, dimensions and color syntax', () => {
  const model = createTramaPattern('radial', { rows: 2, columns: 6 })
  const centers = patternShapes(model).map(({ points }) => points.reduce(
    ([x, y], [px, py]) => [x + px / points.length, y + py / points.length], [0, 0],
  ))
  assert.ok(Math.hypot(...centers[6]) > Math.hypot(...centers[0]))
  assert.equal(new Set(centers.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`)).size, 12)
  assert.deepEqual(importTramaDesign(serializePattern(model)), model)
  assert.deepEqual(importTramaDesign(JSON.stringify(model.source)), model.source)
  assert.throws(() => importPattern(JSON.stringify({ ...model, schemaVersion: 2 })), /schema/)
  assert.throws(() => createTramaPattern('linear', { rows: 32, columns: 32 }), /budget/)
  assert.throws(() => createTramaPattern('linear', { rows: 16, columns: 16 }, {
    ...getTramaPreset('personal'), modules: Array.from({ length: 12 }, (_, i) => ({ ...getTramaPreset('unit').modules[0], id: String(i) })),
  }), /budget/)
  assert.throws(() => createTramaPattern('linear', { colors: ['url(#paint)'] }), /colors/)
})

test('TramaPattern is SSR safe, supports a custom unit and uses no per-instance IDs', () => {
  const markup = renderToStaticMarkup(createElement('div', null,
    createElement(TramaPattern, { composition: getTramaPreset('infra'), columns: 2, rows: 1, label: 'Patrón de infraestructura', size: 128 }),
    createElement(TramaPattern, { preset: 'alternate', columns: 2, rows: 1 }),
  ))
  assert.match(markup, /role="img" aria-label="Patrón de infraestructura"/)
  assert.match(markup, /aria-hidden="true"/)
  assert.doesNotMatch(markup, /\bid=/)
  assert.equal((markup.match(/<polygon/g) ?? []).length, 8)
})
