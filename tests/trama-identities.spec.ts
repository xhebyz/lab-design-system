import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openIdentityStory(page: Page, story: string) {
  await page.goto(`http://127.0.0.1:6007/iframe.html?id=trama-identities--${story}&viewMode=story&globals=a11y.manual:!true`)
  await expect(page.locator('.trama-gallery')).toBeVisible()
}

for (const [story, expected] of [['claro', 'rgb(255, 255, 255)'], ['oscuro', 'rgb(19, 24, 32)'], ['monocromatico', 'rgb(19, 24, 32)']]) {
  test(`TRAMA muestra las siete identidades · ${story}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 840, height: 900 })
    await openIdentityStory(page, story)
    const gallery = page.locator('.trama-gallery')
    await expect(gallery).toHaveCSS('background-color', expected)
    await expect(gallery.locator('.trama-identity__name')).toHaveText(['PERSONAL', 'LAB', 'PRODUCT', 'DATA', 'RESEARCH', 'INFRA', 'UNIT'])
    await expect(gallery.locator('svg[aria-hidden="true"]')).toHaveCount(7)
    await expect(gallery.locator('svg [id]')).toHaveCount(0)
    if (story === 'monocromatico') {
      expect(await gallery.locator('polygon').evaluateAll((nodes) => [...new Set(nodes.map((node) => node.getAttribute('fill')))]))
        .toEqual(['#F5F7FA'])
    }
    const audit = await new AxeBuilder({ page }).include('.trama-gallery').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(audit.violations).toEqual([])
    await page.evaluate(async () => { await document.fonts.ready })
    await gallery.screenshot({ path: info.outputPath(`trama-${story}.png`) })
  })
}

test('la matriz muestra los siete tamaños de cada preset y se adapta a móvil', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await openIdentityStory(page, 'escalas')
  const rows = page.locator('.trama-gallery__scale-row')
  await expect(rows).toHaveCount(7)
  for (const row of await rows.all()) {
    expect(await row.locator('svg').evaluateAll((nodes) => nodes.map((node) => [
      Number(node.getAttribute('width')), Math.round(node.getBoundingClientRect().width),
      Math.round(node.getBoundingClientRect().height),
    ]))).toEqual([16, 24, 32, 48, 64, 128, 256].map((size) => [size, size, size]))
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.setViewportSize({ width: 1050, height: 900 })
  await page.evaluate(async () => { await document.fonts.ready })
  await page.locator('.trama-gallery').screenshot({ path: info.outputPath('trama-escalas.png') })
})

test('TRAMA ofrece un nombre accesible y exporta el SVG personalizado a disco', async ({ page }, info) => {
  await openIdentityStory(page, 'controles')
  await expect(page.getByRole('img', { name: 'TRAMA experimental' })).toHaveAttribute('width', '128')
  await openIdentityStory(page, 'composicion-propia')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: /descargar composición/i }).click()
  const result = await download
  expect(result.suggestedFilename()).toBe('trama-interconexion.svg')
  const path = info.outputPath(result.suggestedFilename())
  await result.saveAs(path)
  const svg = await readFile(path, 'utf8')
  expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox=/)
  expect(svg).not.toMatch(/href=|url\(|<image|\bid=/)
  expect(svg.match(/<polygon/g)).toHaveLength(3)
})
