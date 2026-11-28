import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { labMark } from '@seba-araos/brand'
import { themes } from '@seba-araos/tokens'
import { Badge, Button, Section } from '@seba-araos/ui'

const load = (path) => readFileSync(new URL(path, import.meta.url))
const loadExport = (path) => readFileSync(new URL(import.meta.resolve(path)))
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')

test('the inventory and published Sala Cuna assets preserve the original bytes', () => {
  const inventory = JSON.parse(load('../inventory.json'))
  for (const entry of Object.values(inventory).flat()) {
    if (entry?.exportPath && entry?.sha256) {
      assert.equal(hash(load('../' + entry.exportPath)), entry.sha256, entry.exportPath)
    }
  }
  for (const entry of inventory.assets) {
    const fileName = entry.exportPath.split('/').at(-1)
    assert.equal(hash(loadExport('@seba-araos/brand/sala-cuna/' + fileName)), entry.sha256)
  }
})

test('the LAB symbol preserves the audited size, gap and rotation', () => {
  assert.deepEqual(labMark, { size: 30, gap: 3, rotation: -9 })
  assert.match(loadExport('@seba-araos/brand/lab-mark.svg').toString(), /rotate\(-9 15 15\)/)
})

test('CSS and JSON expose the same theme roles and palette', () => {
  const tokens = JSON.parse(loadExport('@seba-araos/tokens/tokens.json'))
  const css = loadExport('@seba-araos/tokens/styles.css').toString()
  assert.deepEqual(Object.keys(tokens.themes), [...themes])
  assert.equal(tokens.palette.white, '#FFFFFF')
  assert.equal(tokens.palette.charcoal, '#101010')
  assert.equal(tokens.palette['electric-lime'], '#C6FF00')
  assert.equal(tokens.palette['compat-lime'], '#C5FA43')
  for (const [key, value] of Object.entries(tokens.palette)) {
    assert.ok(css.includes(`--lab-color-${key}: ${value};`))
  }
  for (const [theme, roles] of Object.entries(tokens.themes)) {
    const block = css.split(`[data-theme="${theme}"] {`)[1].split('}')[0]
    for (const [role, primitive] of Object.entries(roles)) {
      assert.ok(Object.hasOwn(tokens.palette, primitive))
      assert.ok(block.includes(`--lab-${role}: var(--lab-color-${primitive});`))
    }
  }
})

test('Button preserves native type, disabled state and link semantics', () => {
  const native = renderToStaticMarkup(createElement(Button, { disabled: true }, 'Guardar'))
  assert.match(native, /^<button .*disabled=""[^>]* type="button">Guardar<\/button>$/)
  const submit = renderToStaticMarkup(createElement(Button, { type: 'submit' }, 'Enviar'))
  assert.match(submit, /type="submit"/)
  const link = renderToStaticMarkup(createElement(Button, {
    asChild: true, variant: 'primary', className: 'custom',
  }, createElement('a', { href: '#destino', className: 'link' }, 'Ir')))
  assert.match(link, /^<a .*href="#destino"/)
  assert.match(link, /class="lab-button custom link"/)
  assert.doesNotMatch(link, /role=|type=|disabled=/)
})

test('Section derives a unique accessible name and Badge keeps its text', () => {
  const section = (title) => createElement(Section, { title, headingAs: 'h3' },
    createElement(Badge, { tone: 'positive' }, 'Validado'))
  const markup = renderToStaticMarkup([section('Primera'), section('Segunda')].map(
    (child, index) => createElement('div', { key: index }, child),
  ))
  const ids = [...markup.matchAll(/aria-labelledby="([^"]+)"/g)].map((match) => match[1])
  assert.equal(new Set(ids).size, 2)
  ids.forEach((id) => assert.ok(markup.includes(`<h3 id="${id}"`)))
  assert.match(markup, /data-tone="positive">Validado/)
})
