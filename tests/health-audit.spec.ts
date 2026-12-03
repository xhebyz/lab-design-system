import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Locator, Page, TestInfo } from '@playwright/test'

const storybook = 'http://127.0.0.1:6007'
const health = 'lab-salud-territorial'
const themes = ['light', 'dark'] as const

async function openStory(page: Page, id: string, theme = 'light') {
  await page.goto(`${storybook}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`)
  await expect(page.locator('.lab-preview')).toHaveAttribute('data-theme', theme)
}

function luminance(color: string) {
  const channels = (color.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number)
  expect(channels).toHaveLength(3)
  const [r, g, b] = channels.map((channel) => {
    const s = channel / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

for (const theme of themes) {
  for (const width of [375, 768, 1024, 1440]) {
    test(`la barra conserva su límite en ${theme} a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const id of ['lab--portada', 'datos-chartcontainer--barras']) {
        await openStory(page, id, theme)
        const bar = page.locator('.coverage-bars__track > span').first()
        await expect(bar).toBeVisible()
        for (const percentage of ['80 %', '72 %', '60 %']) {
          await expect(page.locator('.coverage-bars').getByText(percentage, { exact: true })).toBeVisible()
        }
        const colors = await bar.evaluate((fill) => {
          const track = fill.parentElement!
          const style = getComputedStyle(fill)
          return {
            fill: style.backgroundColor, track: getComputedStyle(track).backgroundColor,
            edge: style.borderInlineEndColor, edgeWidth: parseFloat(style.borderInlineEndWidth),
            filledWidth: fill.getBoundingClientRect().width, trackWidth: track.clientWidth,
          }
        })
        expect(colors.filledWidth / colors.trackWidth).toBeCloseTo(0.8, 2)
        expect(colors.edgeWidth).toBeGreaterThanOrEqual(3)
        const separatingContrast = Math.max(
          contrast(colors.fill, colors.track),
          Math.min(contrast(colors.edge, colors.fill), contrast(colors.edge, colors.track)),
        )
        expect(separatingContrast).toBeGreaterThanOrEqual(3)
        if (id === 'datos-chartcontainer--barras') {
          await expect(page.getByText('Costa Norte alcanza 80 %, Valle Central 72 % y Sierra Sur 60 %.')).toBeVisible()
          await page.getByText('Ver datos del gráfico').click()
          await expect(page.getByRole('table')).toBeVisible()
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    })
  }

  for (const mode of ['manager', 'directa']) {
    test(`salto de portada en vista ${mode} y tema ${theme}`, async ({ page }) => {
      const manager = mode === 'manager'
      const frame = page.frameLocator('#storybook-preview-iframe')
      const view = manager ? frame : page
      if (manager) {
        await page.goto(`${storybook}/?path=/story/lab--portada&globals=theme:${theme}`)
      } else {
        await openStory(page, 'lab--portada', theme)
      }
      const cta = view.getByRole('link', { name: 'Explorar el caso de salud' })
      await cta.focus()
      await page.keyboard.press('Enter')
      const region = view.getByRole('region', { name: 'Cobertura de atención primaria' })
      await expect(region).toBeFocused()
      await expect.poll(() => region.evaluate((node) => node.ownerDocument.location.hash)).toBe('#muestra')
      for (const name of ['Métricas', 'Tablas', 'Gráficos']) {
        await page.keyboard.press('Tab')
        const link = view.getByRole('link', { name, exact: true })
        await expect(link).toBeFocused()
        await expect(link).toHaveCSS('outline-style', 'solid')
        await expect(link).toHaveCSS('outline-width', '2px')
      }
    })
  }

  test(`Salud Territorial responde al teclado y a los filtros en ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: theme === 'light' ? 375 : 1024, height: 900 })
    await openStory(page, `${health}--explorar`, theme)
    const status = page.getByRole('status')
    const territory = page.getByRole('combobox', { name: 'Territorio' })
    const period = page.getByRole('combobox', { name: 'Período' })
    const reset = page.getByRole('button', { name: 'Restablecer filtros' })
    const toggle = page.getByText('Ver datos del gráfico')
    const table = page.getByRole('table')
    const chart = page.getByRole('figure', { name: 'Cobertura por territorio' })
    await expect(status).toContainText('70,91 %')
    await page.keyboard.press('Tab')
    await expect(territory).toBeFocused()
    await page.keyboard.press('c')
    await expect(status).toContainText('Junio 2026 · 1 territorio · Cobertura: 80 %')
    await page.keyboard.press('Tab')
    await expect(period).toBeFocused()
    await page.keyboard.press('m')
    await expect(status).toContainText('Mayo 2026 · 1 territorio · Cobertura: 74 %')
    await expect(page.getByText('31 de mayo de 2026')).toBeVisible()
    await expect(chart).toContainText('Costa Norte: 74 %.')
    await expect(page.locator('.coverage-bars__track > span')).toHaveAttribute('style', /74%/)
    await page.keyboard.press('Tab')
    await expect(reset).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(toggle).toBeFocused()
    await page.keyboard.press('Enter')
    const row = table.getByRole('row', { name: /Costa Norte/ })
    await expect(row.getByRole('cell')).toHaveText(['888', '1.200', '74', 'Observado'])
    await expect(table.getByRole('row')).toHaveCount(2)
    await page.keyboard.press('Tab')
    await expect(page.getByRole('region', { name: 'Datos de la visualización sanitaria' })).toBeFocused()
    for (const format of ['CSV', 'JSON']) {
      await page.keyboard.press('Tab')
      const link = page.getByRole('link', { name: new RegExp(format) })
      await expect(link).toBeFocused()
      await expect(link).toHaveAttribute('download', `salud-territorial-ficticia-2026-05-costa.${format.toLowerCase()}`)
    }

    const result = await new AxeBuilder({ page }).include('.health-territorial')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(result.violations).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(theme === 'light' ? 375 : 1024)

    await reset.focus()
    await page.keyboard.press('Enter')
    await expect(territory).toHaveValue('')
    await expect(period).toHaveValue('2026-06')
    await expect(status).toContainText('Junio 2026 · 3 territorios · Cobertura: 70,91 %')
    await expect(table.getByRole('row')).toHaveCount(4)
    await expect(chart).toContainText('Valle Central: 72 %')
    await expect(page.getByRole('link', { name: /CSV/ })).toHaveAttribute('download', /2026-06-todos\.csv$/)
    await expect(page.getByRole('link', { name: /JSON/ })).toHaveAttribute('download', /2026-06-todos\.json$/)
  })
}

test('Salud Territorial presenta carga, error recuperable, vacío y rezago', async ({ page }) => {
  for (const [story, message, button] of [
    ['carga', 'Cargando datos ficticios', 'Completar carga de ejemplo'],
    ['error', 'Consulta interrumpida', 'Reintentar consulta'],
  ] as const) {
    await openStory(page, `${health}--${story}`)
    await expect(page.getByRole('status')).toContainText(message)
    await expect(page.getByRole('link', { name: /descargar/i })).toHaveCount(0)
    if (story === 'error') await expect(page.getByRole('alert')).toContainText('No se pudieron cargar')
    const retry = page.getByRole('button', { name: button })
    await retry.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('status')).toContainText('3 territorios')
    await expect(page.getByRole('status')).toBeFocused()
  }

  await openStory(page, `${health}--vacio`)
  await expect(page.getByRole('status')).toContainText('Julio 2026 · 0 territorios · Sin registros')
  await expect(page.getByRole('link', { name: /descargar/i })).toHaveCount(0)

  await openStory(page, `${health}--rezago`)
  await expect(page.getByText('Requiere actualización')).toBeVisible()
  await expect(page.getByText('30 de abril de 2026')).toBeVisible()
  await page.getByText('Ver datos del gráfico').click()
  const table = page.getByRole('table')
  await expect(table.getByRole('row', { name: /Valle Central/ })).toContainText('Denominador cero')
  await expect(table.getByRole('row', { name: /Sierra Sur/ })).toContainText('Dato suprimido')
  await page.getByRole('combobox', { name: 'Período' }).selectOption('2026-05')
  await expect(table.getByRole('row', { name: /Valle Central/ }).getByRole('cell')).toHaveText(['0', '2.000', '0', 'Observado'])
  await expect(table.getByRole('row', { name: /Sierra Sur/ })).toContainText('Sin datos')
  const zeroTrack = page.locator('.coverage-bars li').filter({ hasText: 'Valle Central' }).locator('.coverage-bars__track')
  await expect(zeroTrack).toBeVisible()
  await expect(zeroTrack.locator('span')).toHaveCount(0)
})

async function savedDownload(page: Page, link: Locator, fileName: string, info: TestInfo) {
  const result = page.waitForEvent('download')
  await link.click()
  const download = await result
  expect(download.suggestedFilename()).toBe(fileName)
  const path = info.outputPath(fileName)
  await download.saveAs(path)
  const bytes = await readFile(path)
  expect(bytes[0]).not.toBe(0xef)
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

function compareFormats(csv: string, json: string) {
  const data = JSON.parse(json)
  const lines = csv.trimEnd().split('\r\n')
  const columns = lines.shift()?.split(',') ?? []
  expect(columns).toEqual([
    'territorio_ficticio', 'atenciones', 'cobertura_pct', 'id', 'programadas', 'estado',
    'unidad', 'periodo', 'fecha_corte', 'fuente', 'ficticio',
  ])
  const number = (value: string) => value === '' ? null : Number(value)
  const rows = lines.map((line) => {
    const [name, visits, coverage, id, scheduled, status, unit, period, cutoff, source, fictional] = line.split(',')
    expect({ unit, period, cutoff, source, fictional }).toEqual({
      unit: data.unidad, period: data.periodo, cutoff: data.fecha_corte,
      source: data.fuente, fictional: String(data.ficticio),
    })
    return { id, name, visits: number(visits), scheduled: number(scheduled), status, coverage: number(coverage) }
  })
  expect(rows).toEqual(data.territorios)
  expect(data.fuente).toBe('Registro ficticio de atención primaria LAB')
  expect(data.ficticio).toBe(true)
  expect(data.unidad).toBe('%')
  return data
}

test('CSV y JSON se escriben en disco con las mismas filas filtradas y codificación UTF-8', async ({ page }, info) => {
  await openStory(page, `${health}--explorar`)
  const territory = page.getByRole('combobox', { name: 'Territorio' })
  const period = page.getByRole('combobox', { name: 'Período' })

  const scenarios = [
    { period: '2026-04', territory: '', cutoff: '2026-04-30', rows: [
      ['costa', 840, 1200, 'observed', 70],
      ['valle', 0, 0, 'zero_denominator', null],
      ['sierra', null, null, 'suppressed', null],
    ] },
    { period: '2026-05', territory: '', cutoff: '2026-05-31', rows: [
      ['costa', 888, 1200, 'observed', 74],
      ['valle', 0, 2000, 'observed', 0],
      ['sierra', null, null, 'missing', null],
    ] },
    { period: '2026-05', territory: 'costa', cutoff: '2026-05-31', rows: [['costa', 888, 1200, 'observed', 74]] },
    { period: '2026-06', territory: '', cutoff: '2026-06-30', rows: [
      ['costa', 960, 1200, 'observed', 80],
      ['valle', 1440, 2000, 'observed', 72],
      ['sierra', 720, 1200, 'observed', 60],
    ] },
  ] as const

  for (const [index, scenario] of scenarios.entries()) {
    if (index === scenarios.length - 1) {
      await page.getByRole('button', { name: 'Restablecer filtros' }).click()
    } else {
      await period.selectOption(scenario.period)
      await territory.selectOption(scenario.territory)
    }
    const base = `salud-territorial-ficticia-${scenario.period}-${scenario.territory || 'todos'}`
    const csv = await savedDownload(page, page.getByRole('link', { name: /CSV/ }), `${base}.csv`, info)
    const json = await savedDownload(page, page.getByRole('link', { name: /JSON/ }), `${base}.json`, info)
    const data = compareFormats(csv, json)
    expect(data.periodo).toBe(scenario.period)
    expect(data.fecha_corte).toBe(scenario.cutoff)
    expect(data.territorios.map(({ id, visits, scheduled, status, coverage }: {
      id: string; visits: number | null; scheduled: number | null; status: string; coverage: number | null
    }) => [id, visits, scheduled, status, coverage])).toEqual(scenario.rows)
  }
})

test('los dos archivos CSV y JSON publicados conservan su forma y contenido', async ({ page }, info) => {
  await openStory(page, 'datos-downloaddata--csv')
  const csv = await savedDownload(page, page.getByRole('link', { name: /CSV/ }), 'salud-datos-ficticios.csv', info)
  expect(csv).toBe('territorio_ficticio,atenciones,cobertura_pct\nCosta Norte,960,80\nValle Central,1440,72\nSierra Sur,720,60\n')
  await openStory(page, 'datos-downloaddata--json')
  const json = await savedDownload(page, page.getByRole('link', { name: /JSON/ }), 'salud-datos-ficticios.json', info)
  expect(JSON.parse(json)).toEqual({
    ficticio: true,
    territorios: [
      { id: 'costa', name: 'Costa Norte', visits: 960, coverage: 80 },
      { id: 'valle', name: 'Valle Central', visits: 1440, coverage: 72 },
      { id: 'sierra', name: 'Sierra Sur', visits: 720, coverage: 60 },
    ],
  })
})

test('la muestra de identidad presenta roles y fuentes de ambos temas', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  await openStory(page, 'lab-identidad--salud-territorial')
  for (const [name, background, ink, surface] of [
    ['Tema claro', 'rgb(255, 255, 255)', 'rgb(16, 16, 16)', 'rgb(242, 242, 242)'],
    ['Tema oscuro', 'rgb(16, 16, 16)', 'rgb(255, 255, 255)', 'rgb(32, 32, 32)'],
  ]) {
    const sample = page.getByRole('region', { name })
    await expect(sample).toHaveCSS('background-color', background)
    await expect(sample.locator('.health-identity__surface')).toHaveCSS('background-color', surface)
    await expect(sample.locator('.lab-mark > span')).toHaveCount(4)
    await expect(sample.getByRole('heading')).toHaveCSS('font-family', /Space Grotesk/)
    await expect(sample.getByText('Las cifras de cobertura', { exact: false })).toHaveCSS('font-family', /Inter Variable/)
    await expect(sample.locator('.editorial-meta')).toHaveCSS('font-family', /JetBrains Mono/)
    await expect(sample.getByRole('link', { name: 'Notas de identidad' })).toHaveCSS('color', ink)
    await expect(sample.getByRole('link', { name: 'Consultar cobertura' })).toHaveCSS('background-color', 'rgb(198, 255, 0)')
  }
  const result = await new AxeBuilder({ page }).include('.health-identity')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(result.violations).toEqual([])
})
