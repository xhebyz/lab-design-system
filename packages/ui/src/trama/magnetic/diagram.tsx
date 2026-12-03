import { memo, useMemo } from 'react'
import type { PointerEventHandler, Ref } from 'react'
import {
  magneticNodeBounds, magneticNodeShapes, magneticPalette, magneticPointList, magneticPolygonList, routeMagneticEdge,
} from '@seba-araos/brand/trama'
import type { MagneticComposition, MagneticEdge, MagneticNode, MagneticPosition, MagneticSelection } from '@seba-araos/brand/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { tramaColors } from '@seba-araos/tokens/trama'

const NodeGlyph = memo(function NodeGlyph({ node, theme, highlighted, movable, labels, dragging }: {
  node: MagneticNode; theme: TramaTheme; highlighted: boolean; movable: boolean; labels: boolean; dragging: boolean
}) {
  const { x, y } = node.position
  const rect = magneticNodeBounds(node)
  const palette = magneticPalette(theme)
  const fill = palette[node.colorRole]
  const stroke = theme === 'light' ? palette.ink : undefined

  return (
    <g className="trama-magnetic__piece" data-magnetic-node={node.id} data-movable={movable} data-dragging={dragging}>
      <rect x={rect.x - 6} y={rect.y - 6} width={rect.width + 12} height={rect.height + 12} fill="transparent" />
      {highlighted && <rect className="trama-magnetic__selection" x={rect.x - 5} y={rect.y - 5}
        width={rect.width + 10} height={rect.height + 10} />}
      <g transform={`translate(${x} ${y}) rotate(${node.rotation}) scale(${node.size})`}>
        {node.type === 'node' ? <circle r=".5" fill={fill} stroke={stroke} strokeWidth={1.25 / node.size} />
          : magneticNodeShapes(node).map((shape, index) => (
            <polygon key={index} points={magneticPolygonList(shape.points)}
              fill={shape.color === tramaColors.core ? palette.system : fill} stroke={stroke} strokeWidth={1.25 / node.size} />
          ))}
      </g>
      {(labels || highlighted) && (
        <text className="trama-magnetic__caption" x={x} y={rect.y + rect.height + 22}>{node.label}</text>
      )}
    </g>
  )
})

const EdgeGlyph = memo(function EdgeGlyph({ edge, from, to, theme, selected, labels }: {
  edge: MagneticEdge; from: MagneticNode; to: MagneticNode; theme: TramaTheme; selected: boolean; labels: boolean
}) {
  const route = useMemo(() => routeMagneticEdge(edge, from, to), [edge, from, to])
  if (!route.points.length) return null
  const stroke = magneticPalette(theme)[edge.type]
  const points = magneticPointList(route.points)
  return (
    <g data-magnetic-edge={edge.id} className="trama-magnetic__edge">
      <polyline points={points} fill="none" stroke="transparent" strokeWidth="14" vectorEffect="non-scaling-stroke" />
      {selected && <polyline points={points} fill="none" stroke="var(--trama-focus)" strokeWidth="5" vectorEffect="non-scaling-stroke" />}
      <polyline points={points} fill="none" stroke={stroke} strokeWidth="2"
        strokeDasharray={edge.type === 'feedback' ? '6 5' : undefined} vectorEffect="non-scaling-stroke" />
      {route.arrow && <polygon points={magneticPointList(route.arrow)} fill={selected ? 'var(--trama-focus)' : stroke} />}
      {(labels || selected) && edge.label && (
        <text className="trama-magnetic__caption" x={route.label.x} y={route.label.y - 8}>{edge.label}</text>
      )}
    </g>
  )
})

function gridPath(width: number, height: number, step: number) {
  const lines: string[] = []
  for (let x = step; x < width; x += step) lines.push(`M${x} 0V${height}`)
  for (let y = step; y < height; y += step) lines.push(`M0 ${y}H${width}`)
  return lines.join('')
}

interface DiagramProps {
  composition: MagneticComposition
  theme: TramaTheme
  selection: MagneticSelection
  focused: string | null
  preview: { id: string; position: MagneticPosition } | null
  movable: boolean
  labels: boolean
  svgRef: Ref<SVGSVGElement>
  onPointerDown: PointerEventHandler<HTMLDivElement>
  onPointerMove: PointerEventHandler<HTMLDivElement>
  onPointerUp: PointerEventHandler<HTMLDivElement>
  onPointerCancel: PointerEventHandler<HTMLDivElement>
}

export function MagneticDiagram({
  composition, theme, selection, focused, preview, movable, labels, svgRef,
  onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
}: DiagramProps) {
  const { width, height } = composition.surface
  const step = composition.grid.step
  const grid = useMemo(() => gridPath(width, height, step), [width, height, step])
  const nodes = useMemo(() => new Map(composition.nodes.map((node) => [node.id, node])), [composition.nodes])
  const movingNode = preview && nodes.get(preview.id)
  const draft = movingNode && preview ? { ...movingNode, position: preview.position } : null
  const resolve = (id: string) => draft?.id === id ? draft : nodes.get(id)

  return (
    <div className="trama-magnetic__stage" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={onPointerCancel} onLostPointerCapture={onPointerCancel}>
      <svg xmlns="http://www.w3.org/2000/svg" className="trama-magnetic__svg" ref={svgRef} width={width} height={height}
        viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        {composition.grid.visible && <path d={grid} className="trama-magnetic__grid" />}
        {composition.edges.map((edge) => {
          const from = resolve(edge.from)
          const to = resolve(edge.to)
          return from && to && <EdgeGlyph key={edge.id} edge={edge} from={from} to={to} theme={theme}
            selected={selection?.kind === 'edge' && selection.id === edge.id} labels={labels} />
        })}
        {composition.nodes.map((node) => (
          <NodeGlyph key={node.id} node={resolve(node.id)!} theme={theme} movable={movable} labels={labels}
            dragging={preview?.id === node.id} highlighted={focused === node.id || preview?.id === node.id
              || (selection?.kind === 'node' && selection.id === node.id)} />
        ))}
      </svg>
      {movable && <MagneticHitAreas nodes={composition.nodes} width={width} height={height} />}
    </div>
  )
}

// HTML hit areas restrict touch-action to pieces; touching the open canvas scrolls normally.
const MagneticHitAreas = memo(function MagneticHitAreas({ nodes, width, height }: {
  nodes: readonly MagneticNode[]; width: number; height: number
}) {
  return (
    <div className="trama-magnetic__hits" aria-hidden="true">
      {nodes.map((node) => {
        const box = magneticNodeBounds(node)
        return <div key={node.id} data-magnetic-hit={node.id} style={{
          left: `${(box.x - 6) / width * 100}%`, top: `${(box.y - 6) / height * 100}%`,
          width: `${(box.width + 12) / width * 100}%`, height: `${(box.height + 12) / height * 100}%`,
        }} />
      })}
    </div>
  )
})
