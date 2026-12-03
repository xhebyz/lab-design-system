import { tramaColors, tramaThemes } from '@seba-araos/tokens/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { magneticNodeShapes, magneticPointList, magneticPolygonList, routeMagneticEdge } from './geometry.js'
import { validateMagneticComposition } from './model.js'
import type { MagneticComposition } from './model.js'

export function magneticPalette(theme: TramaTheme) {
  const colors = tramaThemes[theme]
  return {
    ...colors,
    system: tramaColors.core,
    node: tramaColors.node,
    operation: tramaColors.operation,
    connection: colors.link,
    feedback: colors.operation,
  }
}

function xml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export interface MagneticSvgOptions { theme?: TramaTheme; background?: boolean; labels?: boolean }

export function renderMagneticSvg(
  input: MagneticComposition, { theme = 'dark', background = false, labels = false }: MagneticSvgOptions = {},
) {
  const composition = validateMagneticComposition(input)
  const palette = magneticPalette(theme)
  const { width, height } = composition.surface
  const nodes = new Map(composition.nodes.map((node) => [node.id, node]))
  const text = (label: string, x: number, y: number) =>
    `<text x="${x}" y="${y}" fill="${palette.ink}" text-anchor="middle" font-family="monospace" font-size="12">${xml(label)}</text>`
  const edges = composition.edges.map((edge) => {
    const route = routeMagneticEdge(edge, nodes.get(edge.from)!, nodes.get(edge.to)!)
    if (!route.points.length) return ''
    const stroke = palette[edge.type]
    return [
      `<polyline points="${magneticPointList(route.points)}" fill="none" stroke="${stroke}" stroke-width="2"${edge.type === 'feedback' ? ' stroke-dasharray="6 5"' : ''}/>`,
      route.arrow ? `<polygon points="${magneticPointList(route.arrow)}" fill="${stroke}"/>` : '',
      labels && edge.label ? text(edge.label, route.label.x, route.label.y - 7) : '',
    ].join('')
  })
  const pieces = composition.nodes.map((node) => {
    const fill = palette[node.colorRole]
    const stroke = theme === 'light' ? ` stroke="${palette.ink}" stroke-width="${1.25 / node.size}"` : ''
    const glyph = node.type === 'node' ? `<circle r="0.5" fill="${fill}"${stroke}/>` : magneticNodeShapes(node).map((shape) => {
      const color = shape.color === tramaColors.core ? palette.system : fill
      return `<polygon points="${magneticPolygonList(shape.points)}" fill="${color}"${stroke}/>`
    }).join('')
    const { x, y } = node.position
    return `<g transform="translate(${x} ${y}) rotate(${node.rotation}) scale(${node.size})">${glyph}</g>`
      + (labels ? text(node.label, x, y + node.size * .8 + 9) : '')
  })
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`,
    background ? `<rect width="${width}" height="${height}" fill="${palette.background}"/>` : '',
    ...edges, ...pieces, '</svg>', '',
  ].filter((part, index, all) => part || index === all.length - 1).join('\n')
}
