import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark', 'compat']) {
  test(`contraste y semántica en tema ${theme}`, async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Tema').selectOption(theme)
    await expect(page.locator('[data-brand="lab"]')).toHaveAttribute('data-theme', theme)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(result.violations).toEqual([])
  })
}

test('salto al contenido, foco, activación por teclado y enlace compuesto', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.keyboard.press('Tab')
  const primary = page.getByRole('button', { name: 'Activar' })
  await expect(primary).toBeFocused()
  await expect(primary).toHaveCSS('outline-width', '2px')
  await page.keyboard.press('Space')
  await expect(page.getByRole('status')).toHaveText('Activaciones: 1')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Restablecer' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Activaciones: 0')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Ver estados' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#estados$/)
  await expect(page.getByRole('button', { name: 'No disponible' })).toBeDisabled()
})

test('la demo cabe en 320 px sin desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'LAB UI' })).toBeVisible()
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBe(clientWidth)
})
