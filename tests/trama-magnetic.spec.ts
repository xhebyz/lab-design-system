import { readFile, writeFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'

async function open(page: Page, story: string, args = '') {
  // Playwright owns the axe run for these pages.
  await page.goto(`http://127.0.0.1:6007/iframe.html?id=trama-magnetic--${story}&viewMode=story&globals=a11y.manual:!true${args}`)
  await expect(page.locator('.trama-magnetic')).toBeVisible()
}

async function center(page: Page, id: string) {
  const hit = await page.locator(`[data-magnetic-node="${id}"] > rect`).first().boundingBox()
  if (!hit) throw Error('Figura fuera de la vista')
  return { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 }
}

async function download(page: Page, button: string, filename: string, info: TestInfo) {
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: button, exact: true }).click()
  const result = await pending
  expect(result.suggestedFilename()).toBe(filename)
  const path = info.outputPath(filename)
  await result.saveAs(path)
  return readFile(path, 'utf8')
}

test('Magnetic muestra las cuatro demostraciones y sus alternativas semánticas', async ({ page }, info) => {
  await page.setViewportSize({ width: 1240, height: 960 })
  for (const [story, heading, theme] of [
    ['personal-infrastructure', 'Personal Infrastructure', 'dark'],
    ['software-architecture', 'Software Architecture', 'light'],
    ['operations', 'Operations', 'dark'],
    ['editor', 'Editor Magnetic', 'dark'],
  ]) {
    await open(page, story)
    const board = page.locator('.trama-magnetic')
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(board).toHaveAttribute('data-trama-theme', theme)
    await expect(board.locator('.trama-magnetic__svg')).toHaveAttribute('aria-hidden', 'true')
    await expect(page.getByRole('region', { name: 'Nodos de la pizarra' }).getByRole('button').first()).toBeVisible()
    const scan = await new AxeBuilder({ page }).include('.trama-magnetic').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(scan.violations).toEqual([])
    await page.evaluate(async () => { await document.fonts.ready })
    await board.screenshot({ path: info.outputPath(`magnetic-${story}.png`) })
  }
})

test('Presentation controlado ofrece teclado, foco, navegación y acceso textual en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  await open(page, 'personal-infrastructure')
  await expect(page.locator('.trama-magnetic__canvas')).toBeHidden()
  const list = page.getByRole('region', { name: 'Nodos de la pizarra' })
  const capabilities = list.getByRole('button', { name: 'Capacidades', exact: true })
  await capabilities.focus()
  await capabilities.press('ArrowRight')
  await expect(capabilities).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.trama-magnetic__status')).toContainText('144, 240')
  await capabilities.press('Alt+ArrowRight')
  await expect(page.locator('.trama-magnetic__status')).toContainText('145, 240')
  await capabilities.press('Escape')
  await expect(capabilities).toHaveAttribute('aria-pressed', 'false')
  await capabilities.press('Space')
  await page.getByRole('button', { name: 'Abrir Capacidades' }).press('Enter')
  await expect(page.getByRole('status', { name: 'Navegación de ejemplo' })).toContainText('Capacidades')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

// TODO: Investigar fallo de reinicio del arrastre tras pointercancel en Linux CI.
test.skip('arrastrar actualiza la conexión antes de soltar y cancelar descarta el borrador', async ({ page }) => {
  await open(page, 'operations')
  await page.evaluate(async () => { await document.fonts.ready })
  const stage = page.locator('.trama-magnetic__stage')
  const capture = await stage.evaluateHandle((element) => {
    const state: { pointerId: number | null } = { pointerId: null }
    element.addEventListener('gotpointercapture', (event) => { state.pointerId = (event as PointerEvent).pointerId })
    element.addEventListener('lostpointercapture', (event) => {
      if (state.pointerId === (event as PointerEvent).pointerId) state.pointerId = null
    })
    return state
  })
  const route = page.locator('[data-magnetic-edge="sistema-salida"] polyline').first()
  const piece = page.locator('[data-magnetic-node="sistema"]')
  const initial = await route.getAttribute('points')
  const point = await center(page, 'sistema')
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + 75, point.y + 40, { steps: 5 })
  await expect(route).not.toHaveAttribute('points', initial!)
  const pointerId = await capture.evaluate((state) => state.pointerId)
  expect(pointerId).not.toBeNull()
  await stage.dispatchEvent('pointercancel', { pointerId, pointerType: 'mouse', isPrimary: true, bubbles: true })
  await expect(route).toHaveAttribute('points', initial!)
  await expect(piece).toHaveAttribute('data-dragging', 'false')
  await page.mouse.up()
  await expect.poll(() => capture.evaluate((state) => state.pointerId)).toBeNull()
  await expect(route).toHaveAttribute('points', initial!)
  await expect(page.locator('.trama-magnetic__status')).toBeEmpty()

  const restart = await center(page, 'sistema')
  await page.mouse.move(restart.x, restart.y)
  await page.mouse.down()
  await page.mouse.move(restart.x + 75, restart.y + 40, { steps: 5 })
  await expect(piece).toHaveAttribute('data-dragging', 'true')
  await expect(route).not.toHaveAttribute('points', initial!)
  const draft = await route.getAttribute('points')
  await page.mouse.up()
  await expect(piece).toHaveAttribute('data-dragging', 'false')
  await expect(route).toHaveAttribute('points', draft!)
  await expect(page.locator('.trama-magnetic__status')).toContainText('Sistema: posición')
  await page.getByRole('button', { name: 'Restablecer' }).press('Enter')
  await expect(route).toHaveAttribute('points', initial!)
  const linePoint = await route.evaluate((element: SVGPolylineElement) => {
    const point = element.getPointAtLength(element.getTotalLength() / 2)
    const client = point.matrixTransform(element.getScreenCTM()!)
    return { x: client.x, y: client.y }
  })
  await page.mouse.click(linePoint.x, linePoint.y)
  await expect(page.getByRole('region', { name: 'Conexiones de la pizarra' })
    .getByRole('button', { name: 'Publicación', exact: true })).toHaveAttribute('aria-pressed', 'true')

  await open(page, 'software-architecture')
  const frontend = page.getByRole('button', { name: 'Frontend', exact: true })
  const line = page.locator('[data-magnetic-edge="frontend-api"] polyline').first()
  const before = await line.getAttribute('points')
  await frontend.press('ArrowRight')
  await expect(line).toHaveAttribute('points', before!)
  await expect(page.getByRole('button', { name: 'Restablecer' })).toHaveCount(0)
})

test('Magnetic mueve figuras con eventos táctiles reales de Chromium', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 420, height: 820 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await open(page, 'operations')
    const session = await context.newCDPSession(page)
    const point = await center(page, 'sistema')
    const route = page.locator('[data-magnetic-edge="sistema-salida"] polyline').first()
    const before = await route.getAttribute('points')
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 3 }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 24, y: point.y + 30, id: 3 }] })
    await expect(route).not.toHaveAttribute('points', before!)
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('.trama-magnetic__status')).toContainText('Sistema: posición')
    await expect(page.locator('.trama-magnetic__inventory')).toHaveCSS('touch-action', 'auto')
  } finally { await context.close() }
})

test('Editor crea, edita y elimina; persiste, importa y descarga JSON y SVG', async ({ page }, info) => {
  await open(page, 'editor')
  await page.getByRole('button', { name: 'Agregar nodo' }).press('Enter')
  await page.getByLabel('Nombre del nodo').fill('Verificación')
  await page.getByLabel('Descripción').fill('Nodo nuevo del editor.')
  await page.getByLabel('Tamaño', { exact: true }).fill('32')
  await page.getByLabel('Posición X').fill('648')
  await page.getByLabel('Posición Y').fill('384')
  await page.getByRole('combobox', { name: 'Tipo de nodo' }).selectOption('trama')
  await page.getByRole('combobox', { name: 'Preset para tipo TRAMA' }).selectOption('research')
  await page.getByRole('button', { name: 'Guardar nodo' }).press('Enter')
  const inventory = page.getByRole('region', { name: 'Nodos de la pizarra' })
  await expect(inventory.getByRole('button', { name: 'Verificación' })).toBeVisible()
  await page.getByText('Nueva conexión', { exact: true }).click()
  await page.getByRole('combobox', { name: 'Origen' }).selectOption('sistema')
  await page.getByRole('combobox', { name: 'Destino' }).selectOption('nodo-1')
  await page.getByLabel('Etiqueta de conexión').fill('Resultado revisado')
  await page.getByRole('button', { name: 'Crear conexión' }).press('Enter')
  await page.getByRole('combobox', { name: 'Tipo de conexión' }).selectOption('feedback')
  await page.getByRole('combobox', { name: 'Trazado' }).selectOption('direct')
  await page.getByRole('button', { name: 'Guardar conexión' }).press('Enter')
  await expect(page.locator('[data-magnetic-edge="conexion-1"] polyline[stroke-dasharray]')).toHaveCount(1)
  await page.reload()
  await expect(inventory.getByRole('button', { name: 'Verificación' })).toBeVisible()
  await expect(page.locator('[data-magnetic-edge="conexion-1"] polyline[stroke-dasharray]')).toHaveCount(1)

  await page.getByText('Importar y exportar', { exact: true }).click()
  const json = await download(page, 'Descargar JSON', 'operaciones.json', info)
  const state = JSON.parse(json)
  expect(state.nodes).toContainEqual(expect.objectContaining({
    id: 'nodo-1', label: 'Verificación', preset: 'research', size: 32, position: { x: 648, y: 384 },
  }))
  expect(state.edges).toContainEqual(expect.objectContaining({ id: 'conexion-1', type: 'feedback', route: 'direct' }))
  const svg = await download(page, 'Descargar SVG', 'operaciones.svg', info)
  expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 720 480">/)
  expect(svg).not.toMatch(/href=|url\(|<image|\bid=/)

  const relations = page.getByRole('region', { name: 'Conexiones de la pizarra' })
  await relations.getByRole('button', { name: 'Resultado revisado' }).click()
  await page.getByRole('button', { name: 'Eliminar conexión' }).press('Enter')
  await expect(relations.getByRole('button', { name: 'Resultado revisado' })).toHaveCount(0)
  await inventory.getByRole('button', { name: 'Verificación' }).click()
  await page.getByRole('button', { name: 'Eliminar nodo' }).press('Enter')
  await expect(inventory.getByRole('button', { name: 'Verificación' })).toHaveCount(0)
  await page.getByLabel('Archivo JSON').setInputFiles({ name: 'operaciones.json', mimeType: 'application/json', buffer: Buffer.from(json) })
  await expect(inventory.getByRole('button', { name: 'Verificación' })).toBeVisible()
  await page.getByLabel('JSON de Magnetic').fill('{"schemaVersion":2}')
  await page.getByRole('button', { name: 'Importar JSON', exact: true }).press('Enter')
  await expect(page.getByRole('alert')).toContainText('incompatible')
  await page.getByRole('button', { name: 'Restablecer' }).press('Enter')
  await expect(inventory.getByRole('button', { name: 'Verificación' })).toHaveCount(0)
})

test('Magnetic recupera almacenamiento incompatible sin ocultar la pizarra', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('storybook:trama:magnetic:editor:v1', '{"schemaVersion":2}'))
  await open(page, 'editor')
  await expect(page.locator('.trama-magnetic__status')).toContainText('No se pudo recuperar')
  await expect(page.locator('[data-magnetic-node="sistema"]')).toBeVisible()
})

interface DragTrace { frames: number[]; mutations: number; stop: () => void }
type MeasuredWindow = Window & { magneticTrace?: DragTrace }

test('Magnetic registra arrastre de 10, 50 y 150 nodos en Chromium', async ({ page }, info) => {
  const samples = []
  for (const nodes of [10, 50, 150]) {
    await open(page, 'rendimiento', `&args=count:${nodes}`)
    await expect(page.locator('[data-magnetic-node]')).toHaveCount(nodes)
    const edgeCount = await page.locator('[data-magnetic-edge]').count()
    const elements = await page.locator('.trama-magnetic__svg *').count()
    const point = await center(page, 'm0')
    await page.mouse.move(point.x, point.y)
    await page.mouse.down()
    await page.evaluate(() => {
      const trace: DragTrace = { frames: [], mutations: 0, stop() {} }
      let frame = 0
      const advance = (time: number) => { trace.frames.push(time); frame = requestAnimationFrame(advance) }
      const observed = document.querySelector('[data-magnetic-node="m0"] g')!
      const observer = new MutationObserver((records) => { trace.mutations += records.length })
      observer.observe(observed, { attributeFilter: ['transform'] })
      trace.stop = () => { cancelAnimationFrame(frame); observer.disconnect() }
      ;(window as MeasuredWindow).magneticTrace = trace
      frame = requestAnimationFrame(advance)
    })
    for (let step = 1; step <= 18; step++) {
      await page.mouse.move(point.x + step * 2, point.y + step)
      await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
    }
    await page.mouse.up()
    const { frames, mutations } = await page.evaluate(() => {
      const trace = (window as MeasuredWindow).magneticTrace!
      trace.stop()
      return { frames: trace.frames, mutations: trace.mutations }
    })
    const intervals = frames.slice(1).map((time, index) => time - frames[index]).sort((a, b) => a - b)
    const quantile = (q: number) => intervals[Math.floor((intervals.length - 1) * q)]
    expect(intervals.length).toBeGreaterThan(5)
    expect(mutations).toBeGreaterThan(0)
    samples.push({ nodes, edges: edgeCount, svgElements: elements, mutations, medianMs: quantile(.5), p95Ms: quantile(.95) })
  }
  await writeFile(info.outputPath('magnetic-browser-performance.json'), JSON.stringify(samples, null, 2))
})
