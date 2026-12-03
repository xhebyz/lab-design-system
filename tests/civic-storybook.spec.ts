import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const storybook = 'http://127.0.0.1:6007'
const stories = [
  ['Portada', 'lab--portada'],
  ['Metric', 'datos-metric--conteo'],
  ['MetricComparison', 'datos-metriccomparison--aumento'],
  ['DataSource', 'datos-datasource--con-referencia'],
  ['DataFreshness', 'datos-datafreshness--rezagado'],
  ['Methodology', 'datos-methodology--abierta'],
  ['Formula', 'datos-formula--cobertura'],
  ['DataTable', 'datos-datatable--cobertura'],
  ['ChartContainer', 'datos-chartcontainer--barras'],
  ['DownloadData', 'datos-downloaddata--csv'],
  ['TerritorySelector', 'datos-territoryselector--filtrar'],
  ['ProjectHeader', 'proyectos-projectheader--con-navegacion'],
  ['ProjectFooter', 'proyectos-projectfooter--con-recursos'],
] as const

async function openStory(page: Page, id: string, theme = 'light') {
  await page.goto(`${storybook}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme};a11y.manual:!true`)
  await expect(page.locator('.lab-preview')).toHaveAttribute('data-theme', theme)
  await expect(page.getByText(/datos ficticios · ilustración sanitaria/i)).toBeVisible()
}

for (const [name, id] of stories) {
  for (const { theme, width } of [{ theme: 'light', width: 320 }, { theme: 'dark', width: 1200 }]) {
    test(`${name} · axe en tema ${theme} a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 })
      await openStory(page, id, theme)
      if (name === 'ChartContainer') {
        await page.getByText('Ver datos del gráfico', { exact: true }).click()
      }
      await page.evaluate(async () => { await document.fonts.ready })
      const result = await new AxeBuilder({ page })
        .include('.lab-preview')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(result.violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    })
  }
}

test('el manager abre la portada, carga recursos locales y conserva las rutas de v0.1.0', async ({ page, request }) => {
  await page.goto(storybook)
  await expect(page).toHaveURL(/path=\/story\/lab--portada/)
  await expect(page.getByRole('link', { name: 'seba.araos / LAB' })).toBeVisible()
  await expect(page.locator('.sidebar-item[data-selected="true"]')).toHaveCSS('background-color', 'rgb(198, 255, 0)')
  await expect(page.getByRole('heading', { name: 'Addon panel' })).toBeHidden()
  const preview = page.frameLocator('#storybook-preview-iframe')
  await expect(preview.getByRole('heading', { name: /diseño para.*lo público/i })).toBeVisible()

  for (const file of ['lab-mark.svg', 'inter.woff2', 'space-grotesk.woff2', 'jetbrains-mono.woff2']) {
    const asset = await request.get(`${storybook}/lab-assets/${file}`)
    expect(asset.ok()).toBe(true)
    if (file.endsWith('.woff2')) {
      expect((await asset.body()).subarray(0, 4).toString()).toBe('wOF2')
    } else {
      expect(await asset.text()).toContain('rotate(-9 15 15)')
    }
  }
  const index = await (await request.get(`${storybook}/index.json`)).json()
  for (const path of ['acciones', 'etiquetas', 'seccion', 'firma']) {
    expect(index.entries[`lab-ui-primitivas--${path}`]).toBeTruthy()
  }
  for (const [, id] of stories.slice(1)) {
    expect(index.entries[`${id.split('--')[0]}--docs`]?.type).toBe('docs')
  }
  await preview.getByRole('link', { name: 'Métricas' }).click()
  await expect(page).toHaveURL(/path=\/docs\/datos-metric--docs/)
  await expect(preview.getByRole('heading', { name: 'Metric', exact: true })).toBeVisible()
})

test('Methodology y ChartContainer se abren por teclado', async ({ page }) => {
  await openStory(page, 'datos-methodology--plegada')
  const summary = page.getByText('Cómo se calcula la cobertura')
  await expect(page.getByRole('list')).toBeHidden()
  await summary.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('list')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByRole('list')).toBeHidden()

  await openStory(page, 'datos-chartcontainer--barras')
  const dataToggle = page.getByText('Ver datos del gráfico', { exact: true })
  await dataToggle.focus()
  await page.keyboard.press('Enter')
  const table = page.getByRole('table', { name: 'Datos de la visualización ficticia' })
  await expect(table).toBeVisible()
  await expect(table.getByRole('rowheader', { name: 'Costa Norte' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('region', { name: 'Datos de la visualización ficticia' })).toBeFocused()
})

test('Formula conserva MathML y muestra la alternativa si falla el análisis', async ({ page }) => {
  await openStory(page, 'datos-formula--cobertura')
  await expect(page.locator('.lab-formula math')).toHaveCount(1)
  await expect(page.locator('.lab-formula .katex-html')).toHaveAttribute('aria-hidden', 'true')
  await openStory(page, 'datos-formula--no-disponible')
  await expect(page.getByText('Fórmula no disponible para este registro ficticio.')).toBeVisible()
})

test('TerritorySelector filtra por teclado y presenta el estado deshabilitado', async ({ page }) => {
  await openStory(page, 'datos-territoryselector--filtrar')
  const selector = page.getByRole('combobox', { name: 'Territorio ficticio' })
  await expect(selector).toHaveAccessibleDescription(/elige una zona/i)
  await page.keyboard.press('Tab')
  await expect(selector).toBeFocused()
  await page.keyboard.press('c')
  await expect(page.getByRole('status')).toContainText('Cobertura en Costa Norte')
  await openStory(page, 'datos-territoryselector--deshabilitado')
  await expect(page.getByRole('combobox')).toBeDisabled()
})

test('DownloadData descarga ambos formatos con nombres identificados como ficticios', async ({ page }) => {
  for (const format of ['csv', 'json']) {
    await openStory(page, `datos-downloaddata--${format}`)
    const requested = page.waitForEvent('download')
    await page.getByRole('link', { name: /descargar datos ficticios/i }).click()
    const download = await requested
    expect(download.suggestedFilename()).toBe(`salud-datos-ficticios.${format}`)
    expect(await download.failure()).toBeNull()
  }
})

test('los proyectos y las fuentes conservan sus destinos y el enlace actual', async ({ page }) => {
  await openStory(page, 'proyectos-projectheader--con-navegacion')
  await expect(page.getByRole('link', { name: 'Resumen' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: 'Fuentes' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#fuentes$/)

  await openStory(page, 'proyectos-projectfooter--con-recursos')
  await page.getByRole('link', { name: 'Créditos' }).click()
  await expect(page).toHaveURL(/#creditos$/)

  await openStory(page, 'datos-datasource--con-referencia')
  await page.getByRole('link', { name: /registro de atención primaria/i }).click()
  await expect(page).toHaveURL(/#registro$/)
})
