import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as brand from '@seba-araos/brand'
import * as ui from '@seba-araos/ui'
import {
  createTramaComposition, getTramaPreset, importComposition, renderCompositionSvg,
  serializeComposition, transformTramaComposition,
} from '@seba-araos/brand/trama'
import { tramaColors, tramaThemes } from '@seba-araos/tokens/trama'
import { TramaIdentity, TramaSymbol } from '@seba-araos/ui/trama'

test('TRAMA is opt-in and tokens match the isolated CSS scopes', () => {
  assert.equal(brand.getTramaPreset, undefined)
  assert.equal(ui.TramaSymbol, undefined)
  const css = readFileSync(new URL(import.meta.resolve('@seba-araos/tokens/trama.css')), 'utf8')
  for (const [theme, roles] of Object.entries(tramaThemes)) {
    const block = css.split(`[data-trama-theme='${theme}'] {`)[1].split('}')[0]
    for (const [key, value] of Object.entries(roles)) {
      assert.ok(block.includes(`--trama-${key.replace('onAccent', 'on-accent')}: ${value};`))
    }
  }
})

test('public composition API preserves the input and serializes autonomous SVG', () => {
  const base = getTramaPreset('data')
  const model = createTramaComposition({
    ...base, modules: [base.modules[0], { ...base.modules[1], translate: [18, 2] }],
  })
  const revised = transformTramaComposition(model, { rotation: 45, separation: 12, theme: 'light', core: { size: 68 } })
  assert.equal(model.rotation, 0)
  assert.equal(revised.rotation, 45)
  assert.equal(revised.modules[1].offset, 12)
  assert.equal(revised.modules[0].color, tramaThemes.light.link)
  assert.equal(revised.core.color, tramaColors.core)
  assert.equal(revised.core.size, 68)
  assert.deepEqual(importComposition(serializeComposition(revised)), revised)
  assert.doesNotMatch(renderCompositionSvg(revised), /(?:href=|url\(|<image|id=|var\()/)
  const monochrome = getTramaPreset('personal', { monochrome: true, theme: 'light' })
  assert.ok(monochrome.modules.every((m) => m.color === tramaThemes.light.ink))
  assert.equal(monochrome.core.color, tramaThemes.light.ink)
})

test('SSR exposes one named symbol and a decorative identity, without SVG IDs', () => {
  const markup = renderToStaticMarkup(h('main', null,
    h(TramaSymbol, { preset: 'unit', size: 24, label: 'Módulo TRAMA', core: { visible: true } }),
    h(TramaIdentity, { composition: getTramaPreset('research'), theme: 'light', name: 'Research', subtitle: 'Investigación aplicada' }),
    h(TramaSymbol, { preset: 'personal', theme: 'light' }),
  ))
  assert.match(markup, /width="24" height="24".*?role="img" aria-label="Módulo TRAMA"/)
  assert.match(markup, /data-trama-theme="light".*?aria-hidden="true".*?Research/)
  assert.equal((markup.match(/role="img"/g) ?? []).length, 1)
  assert.doesNotMatch(markup, /\bid=/)
})
