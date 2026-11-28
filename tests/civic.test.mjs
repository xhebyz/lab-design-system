import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataTable, Formula } from '@seba-araos/ui'

test('Formula emits MathML and disallows links from LaTeX', () => {
  const markup = renderToStaticMarkup(createElement(Formula, {
    label: 'Cobertura',
    latex: String.raw`\frac{960}{1200} \times 100`,
  }))
  assert.match(markup, /<math/)
  assert.match(markup, /<mfrac>/)
  const unsafe = renderToStaticMarkup(createElement(Formula, {
    label: 'Enlace',
    latex: String.raw`\href{https://example.org}{enlace}`,
  }))
  assert.doesNotMatch(unsafe, /<a\s+href=/)
})

test('DataTable preserves scoped headers and the empty row spans all columns', () => {
  const columns = [
    { id: 'name', label: 'Territorio', rowHeader: true, render: (row) => row.name },
    { id: 'total', label: 'Atenciones', numeric: true, render: (row) => row.total },
  ]
  const props = { caption: 'Datos ficticios', columns, rowKey: (row) => row.name }
  const populated = renderToStaticMarkup(createElement(DataTable, {
    ...props, rows: [{ name: 'Costa Norte', total: 960 }],
  }))
  assert.match(populated, /<th scope="row">Costa Norte<\/th>/)
  assert.match(populated, /<td data-numeric="true">960<\/td>/)

  const empty = renderToStaticMarkup(createElement(DataTable, { ...props, rows: [] }))
  assert.match(empty, /<td colSpan="2">No hay registros disponibles.<\/td>/i)
})
