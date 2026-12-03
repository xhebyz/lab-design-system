import { magneticColorRole, validateMagneticComposition } from '@seba-araos/brand/trama'
import type { MagneticComposition, MagneticEdge, MagneticNode, MagneticNodeType } from '@seba-araos/brand/trama'
import type { TramaPreset } from '@seba-araos/brand/trama'

function piece(id: string, type: MagneticNodeType, x: number, y: number, label: string, description: string, preset?: TramaPreset): MagneticNode {
  return { id, type, position: { x, y }, rotation: 0, size: type === 'trama' ? 78 : type === 'system' ? 56 : 42,
    colorRole: magneticColorRole(type), label, description, ...(preset && { preset }) }
}

function edge(from: string, to: string, label: string, type: MagneticEdge['type'] = 'connection', route: MagneticEdge['route'] = 'orthogonal'): MagneticEdge {
  return { id: `${from}-${to}`, from, to, label, type, route, directed: true }
}

function board(id: string, nodes: MagneticNode[], edges: MagneticEdge[]): MagneticComposition {
  return validateMagneticComposition({
    schemaVersion: 1, id, surface: { width: 720, height: 480 }, grid: { step: 24, snap: true, visible: true },
    nodes, edges, metadata: { origen: 'Datos de demostración' },
  })
}

export const personalInfrastructure = board('infraestructura-personal', [
  piece('personal', 'trama', 360, 240, 'PERSONAL', 'Identidad central para explorar las demás áreas.', 'personal'),
  piece('experiencia', 'system', 120, 96, 'Experiencia', 'Trayectoria profesional de ejemplo.'),
  piece('proyectos', 'system', 600, 96, 'Proyectos', 'Portafolio ficticio de tecnología cívica.'),
  piece('capacidades', 'node', 120, 240, 'Capacidades', 'Diseño, software y visualización de datos.'),
  piece('investigacion', 'operation', 600, 240, 'Investigación', 'Una línea experimental sobre interfaces públicas.'),
  piece('servicios', 'operation', 120, 384, 'Servicios', 'Acompañamiento técnico y sistemas de diseño.'),
  piece('contacto', 'node', 600, 384, 'Contacto', 'Punto de entrada para conversaciones y colaboraciones.'),
], [
  edge('experiencia', 'personal', 'Trayectoria'), edge('personal', 'proyectos', 'Portafolio'),
  edge('capacidades', 'personal', 'Capacidades', 'connection', 'direct'),
  edge('personal', 'investigacion', 'Exploración', 'connection', 'direct'),
  edge('personal', 'servicios', 'Práctica'), edge('contacto', 'personal', 'Contacto', 'feedback'),
])

export const softwareArchitecture = board('arquitectura-software', [
  piece('infra', 'trama', 120, 120, 'Infraestructura', 'Ejecución y despliegue de servicios.', 'infra'),
  piece('frontend', 'system', 120, 336, 'Frontend', 'Interfaz de consulta pública.'),
  piece('api', 'node', 336, 336, 'API', 'Expone los datos validados.'),
  piece('procesamiento', 'operation', 336, 120, 'Procesamiento', 'Transforma y valida las entradas.'),
  piece('db', 'system', 576, 336, 'Base de datos', 'Mantiene los registros procesados.'),
  piece('externos', 'node', 576, 120, 'Servicios externos', 'Suministran datos de terceros.'),
], [
  edge('infra', 'procesamiento', 'Ejecución', 'connection', 'direct'),
  edge('frontend', 'api', 'Consulta', 'connection', 'direct'),
  edge('api', 'db', 'Lectura', 'connection', 'direct'),
  edge('externos', 'procesamiento', 'Ingesta', 'connection', 'direct'),
  edge('procesamiento', 'db', 'Escritura'),
  edge('db', 'infra', 'Estado del servicio', 'feedback'),
])

export const operations = board('operaciones', [
  piece('entrada', 'node', 96, 240, 'Entrada', 'Recepción de señales de campo.'),
  piece('clasificar', 'operation', 240, 240, 'Clasificar', 'Primera operación de categorización.'),
  piece('sistema', 'system', 384, 240, 'Sistema', 'Unidad principal de coordinación.'),
  piece('salida', 'node', 624, 240, 'Salida', 'Publicación del resultado.'),
  piece('auditar', 'operation', 528, 360, 'Auditar', 'Verificación de resultados y realimentación.'),
  piece('supervisar', 'system', 384, 96, 'Supervisión', 'Control operativo del flujo.'),
], [
  edge('entrada', 'clasificar', 'Captura', 'connection', 'direct'),
  edge('clasificar', 'sistema', 'Derivación', 'connection', 'direct'),
  edge('sistema', 'salida', 'Publicación', 'connection', 'direct'),
  edge('supervisar', 'sistema', 'Control', 'connection', 'direct'),
  edge('salida', 'auditar', 'Verificación'),
  edge('auditar', 'sistema', 'Retorno', 'feedback'),
])

export function benchmarkBoard(count: number): MagneticComposition {
  const length = Math.min(150, Math.max(1, Math.floor(count)))
  const columns = Math.ceil(Math.sqrt(length))
  const gap = 60
  const nodes = Array.from({ length }, (_, index) => ({
    ...piece(`m${index}`, 'node', 42 + index % columns * gap, 42 + Math.floor(index / columns) * gap, `Nodo ${index + 1}`, 'Muestra de medición.'),
    size: 26,
  }))
  return validateMagneticComposition({
    schemaVersion: 1, id: 'medicion', surface: { width: Math.max(160, columns * gap + 24), height: Math.max(160, Math.ceil(length / columns) * gap + 24) },
    grid: { step: 12, visible: false, snap: false },
    nodes, edges: nodes.flatMap(({ id }, index) => [
      ...(index % columns && index > 0 ? [edge(`m${index - 1}`, id, '')] : []),
      ...(index >= columns ? [edge(`m${index - columns}`, id, '', 'feedback')] : []),
    ]),
  })
}
