import { benchmarkBoard } from '../apps/storybook/src/trama/magnetic-fixtures.ts'
import {
  magneticPosition, renderMagneticSvg, routeMagneticEdge, serializeMagneticComposition,
} from '@seba-araos/brand/trama'

function median(run, count = 101) {
  for (let i = 0; i < 20; i++) run(i)
  const durations = Array.from({ length: count }, (_, index) => {
    const start = performance.now()
    run(index)
    return performance.now() - start
  }).sort((a, b) => a - b)
  return Number(durations[Math.floor(count / 2)].toFixed(4))
}

for (const count of [10, 50, 150]) {
  const board = benchmarkBoard(count)
  const byId = new Map(board.nodes.map((node) => [node.id, node]))
  const active = board.nodes[Math.floor(count / 2)]
  const incident = board.edges.filter((edge) => edge.from === active.id || edge.to === active.id)
  const allRoutes = () => board.edges.map((edge) => routeMagneticEdge(edge, byId.get(edge.from), byId.get(edge.to)))
  const moved = (index) => {
    const position = magneticPosition(active, { x: active.position.x + index % 9, y: active.position.y + index % 7 },
      board.surface, board.grid)
    const node = { ...active, position }
    return incident.map((edge) => routeMagneticEdge(edge, edge.from === active.id ? node : byId.get(edge.from),
      edge.to === active.id ? node : byId.get(edge.to)))
  }
  console.log(JSON.stringify({
    nodes: count, edges: board.edges.length, incident: incident.length,
    generationMs: median(() => benchmarkBoard(count)),
    routingMs: median(allRoutes),
    updateMs: median(moved),
    svgMs: median(() => renderMagneticSvg(board), 51),
    jsonBytes: Buffer.byteLength(serializeMagneticComposition(board)),
    svgBytes: Buffer.byteLength(renderMagneticSvg(board)),
  }))
}
