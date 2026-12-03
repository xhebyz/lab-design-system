import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'

async function open(page: Page, id: string) {
  await page.goto(`http://127.0.0.1:6007/iframe.html?id=trama-design--${id}&viewMode=story&globals=a11y.manual:!true`)
  await expect(page.locator('.trama-gallery')).toBeVisible()
}

async function saved(page: Page, link: string, name: string, info: TestInfo) {
  const pending = page.waitForEvent('download')
  await page.getByRole('link', { name: link }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe(name)
  const path = info.outputPath(name)
  await download.saveAs(path)
  return readFile(path, 'utf8')
}

test('la colección y los ocho ejemplos editoriales de TRAMA son visibles y adaptables', async ({ page }, info) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await open(page, 'patrones')
  await expect(page.locator('.trama-design__sample')).toHaveCount(7)
  await expect(page.locator('.trama-design__swatch svg')).toHaveCount(14)
  await page.locator('.trama-gallery').screenshot({ path: info.outputPath('trama-patrones.png') })
  await open(page, 'aplicaciones')
  await expect(page.locator('.trama-design__application')).toHaveCount(8)
  await page.locator('.trama-gallery').screenshot({ path: info.outputPath('trama-aplicaciones.png') })
  await page.setViewportSize({ width: 375, height: 820 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  const audit = await new AxeBuilder({ page }).include('.trama-gallery').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(audit.violations).toEqual([])
})

test('Studio edita ambos modos, importa JSON, descarga archivos y restablece', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page, 'constructor')
  const identity = page.getByRole('img', { name: 'Vista previa de la identidad' })
  await expect(identity.locator('polygon')).toHaveCount(5)
  const reference = await identity.locator('polygon').first().getAttribute('points')
  await page.getByLabel('Rotación global').fill('45')
  await expect(identity.locator('polygon').first()).not.toHaveAttribute('points', reference!)
  await page.getByRole('button', { name: 'Separar', exact: true }).click()
  await expect(page.getByLabel('Separación', { exact: true })).toHaveValue('36')
  await page.getByRole('button', { name: 'Converger' }).click()
  await expect(page.getByLabel('Separación', { exact: true })).toHaveValue('0')
  await page.getByLabel('Retícula').check()
  await expect(page.locator('.trama-studio__canvas')).toHaveAttribute('data-grid', 'true')
  await page.locator('.trama-gallery').screenshot({ path: info.outputPath('trama-studio-identidad.png') })

  await page.getByRole('combobox', { name: 'Modo', exact: true }).selectOption('pattern')
  await page.getByRole('combobox', { name: 'Tema', exact: true }).selectOption('light')
  await page.getByLabel('Filas o anillos').fill('2')
  await page.getByLabel('Columnas o posiciones').fill('3')
  await page.getByLabel('Monocromo').check()
  const pattern = page.getByRole('img', { name: 'Vista previa del patrón' })
  await expect(pattern.locator('polygon')).toHaveCount(6)
  await expect(pattern.locator('polygon').first()).toHaveAttribute('fill', '#131820')
  await page.locator('.trama-gallery').screenshot({ path: info.outputPath('trama-studio-patron.png') })
  const svg = await saved(page, 'Descargar gráfico SVG', 'trama-patron.svg', info)
  expect(svg.match(/<polygon/g)).toHaveLength(6)
  expect(svg).not.toMatch(/href=|url\(|<image|\bid=/)
  const unit = await saved(page, 'Descargar unidad SVG', 'trama-unidad.svg', info)
  expect(unit.match(/<polygon/g)).toHaveLength(1)
  const json = await saved(page, 'Descargar parámetros JSON', 'trama-parametros.json', info)
  expect(JSON.parse(json)).toMatchObject({ schemaVersion: 1, kind: 'trama-pattern', rows: 2, columns: 3 })
  await page.getByRole('button', { name: 'Copiar código React' }).press('Enter')
  const copyStatus = page.getByRole('status')
  await expect(copyStatus).toHaveText(/Copiado al portapapeles|Selecciona y copia/)
  if ((await copyStatus.textContent())?.includes('Selecciona')) {
    await expect(page.getByLabel('Texto para copiar')).toHaveValue(/<TramaPattern/)
  }

  await page.getByRole('button', { name: 'Restablecer' }).press('Enter')
  await expect(identity.locator('polygon')).toHaveCount(5)
  await expect(page.getByRole('combobox', { name: 'Modo', exact: true })).toHaveValue('identity')
  await page.getByLabel('JSON de TRAMA').fill('{"schemaVersion":2}')
  await page.getByRole('button', { name: 'Importar JSON' }).press('Enter')
  await expect(page.getByRole('alert')).toContainText('inválido')
  await page.getByLabel('JSON de TRAMA').fill(json)
  await page.getByRole('button', { name: 'Importar JSON' }).press('Enter')
  await expect(page.getByRole('status')).toContainText('Composición importada')
  await expect(pattern.locator('polygon')).toHaveCount(6)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByLabel('Archivo JSON').setInputFiles({
    name: 'trama-parametros.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ ...JSON.parse(json), columns: 2 })),
  })
  await expect(pattern.locator('polygon')).toHaveCount(4)
  const audit = await new AxeBuilder({ page }).include('.trama-studio').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(audit.violations).toEqual([])
})

test('Studio anima una convergencia finita y respeta movimiento reducido', async ({ page }) => {
  await open(page, 'constructor')
  const polygon = page.getByRole('img').locator('polygon').first()
  const canonical = await polygon.getAttribute('points')
  await page.getByRole('button', { name: 'Ensamblar' }).click()
  await expect.poll(() => polygon.getAttribute('points'), { intervals: [10, 20, 30] }).not.toBe(canonical)
  await expect(polygon).toHaveAttribute('points', canonical!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('button', { name: 'Ensamblar' }).click()
  await expect(polygon).toHaveAttribute('points', canonical!)
})
