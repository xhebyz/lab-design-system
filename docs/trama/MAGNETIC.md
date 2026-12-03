# TRAMA Magnetic

Superficie de infraestructura visual reutilizable. Las piezas se distinguen por forma y función: cuadrado lima para sistemas, triángulo violeta para operaciones, círculo azul para nodos y un preset TRAMA para identidades. Las conexiones usan azul continuo y la retroalimentación violeta discontinua. Son convenciones contemporáneas de TRAMA.

## Entradas públicas

| Subruta | Contrato |
| --- | --- |
| `@seba-araos/brand/trama` | `MagneticComposition`, `MagneticNode`, `MagneticEdge`, `MagneticPosition`, `MagneticGrid`, `MagneticViewport` y `MagneticSelection`; validación, movimiento, límites, coordenadas, anclaje, rutas y exportación. |
| `@seba-araos/ui/trama` | `TramaMagneticSurface`, `TramaMagneticSurfaceProps` y `MagneticStorage`. |
| `@seba-araos/tokens/trama.css` y `@seba-araos/ui/trama.css` | Temas Post-SYNCO y estilos optativos del componente. |

Una composición de esquema `1` define `id`, `surface: { width, height }`, `grid: { step, visible, snap }`, nodos, conexiones y metadatos opcionales. Las unidades SVG comienzan arriba a la izquierda y cada nodo se coloca por el centro. Un nodo admite rotación, tamaño, descripción, rol cromático, metadatos, un preset si es de tipo `trama` y un enlace. Una arista liga dos IDs y admite dirección, rótulo, conexión o retroalimentación y trazado recto u ortogonal. Los metadatos son pares de texto. Se permiten enlaces HTTP(S), mailto, rutas desde la raíz y fragmentos.

`validateMagneticComposition` verifica versiones, IDs, tipos, enlaces, números finitos, referencias, dimensiones y límites. `moveMagneticNode` ajusta el centro a la retícula y respeta la caja rotada de la figura. `magneticPointFromClient` invierte el viewport SVG centrado con `meet`. `magneticAnchor` calcula la salida del contorno del cuadrado, triángulo o círculo. Para TRAMA utiliza su caja ajustada rotada. El trazado ortogonal elige el eje dominante y un punto medio. Se omiten trazos invertidos por puertos coincidentes. Las rutas pueden cruzar figuras ajenas a sus extremos.

## Presentation y Editor

**Presentation** muestra información contextual, permite seleccionar nodos y conexiones, y admite movimiento y restablecimiento de posiciones. La navegación es explícita: el enlace contextual usa `href`, o el botón delega a `onNodeActivate`. Un gesto de arrastre no activa navegación. `readOnly` conserva selección, exploración y controles de vista. `movable={false}` desactiva el movimiento sin cambiar el resto del modo.

**Editor** añade, modifica y elimina nodos y conexiones; eliminar un nodo también retira sus aristas. Los formularios HTML editan tipos, nombres, descripciones, tamaños, posiciones, rotación, enlaces y el preset TRAMA. El editor importa JSON pegado o desde archivo, exporta los dos formatos y restablece la composición inicial. La configuración de superficie, paso de retícula y roles cromáticos se suministra mediante el modelo. El control de ajuste puede fijarse con `snapToGrid`. La visibilidad de la retícula es independiente del ajuste.

Las listas HTML proporcionan el equivalente textual y accesible del SVG. Enter o Espacio activa el botón de selección; el botón contextual abre el destino. Las flechas mueven el nodo enfocado, Alt usa incrementos de una unidad sin ajuste, y Escape deselecciona. Las posiciones se anuncian al confirmar cambios. Al tocar una pieza, su zona de captura HTML reserva el gesto; fuera de esas zonas, el gesto táctil conserva el desplazamiento de página. `smallScreen` admite `fit`, `scroll` para una superficie de al menos 600 px, o `text` para usar las listas en pantalla estrecha. `maxWidth` limita el contenedor. Las transiciones de selección respetan movimiento reducido. El arrastre actualiza la posición de inmediato.

## Integración controlada

```tsx
import { useState } from 'react'
import type { MagneticComposition, MagneticSelection } from '@seba-araos/brand/trama'
import { TramaMagneticSurface } from '@seba-araos/ui/trama'
import '@seba-araos/tokens/trama.css'
import '@seba-araos/ui/trama.css'

export function Infraestructura({ initial }: { initial: MagneticComposition }) {
  const [composition, setComposition] = useState(initial)
  const [selection, setSelection] = useState<MagneticSelection>(null)

  return (
    <TramaMagneticSurface composition={composition} onChange={setComposition}
      selection={selection} onSelectionChange={setSelection} mode="presentation" smallScreen="text"
      onNodeActivate={(node) => {
        if (node.href) window.location.assign(node.href)
      }}
      renderContext={({ node }) => node?.metadata?.area && <p>{node.metadata.area}</p>} />
  )
}
```

El consumidor decide rutas y contenido. `onNodeSelect` recibe la figura o `null`, y `onChange` recibe las operaciones confirmadas. Para estado interno pasa `defaultComposition`. Si eliges estado interno y `storageKey`, se habilita localStorage después del montaje. Puede suministrarse un adaptador síncrono `{ read(key), write(key, json) }` mediante `storage`. En estado controlado, la persistencia corresponde al consumidor. Los fallos de lectura o escritura conservan una composición utilizable. Restablecer usa la composición recibida al montar y persiste el cambio cuando está habilitado. Para cargar otra pizarra como nueva línea base, remonta el componente con una clave distinta.

`serializeMagneticComposition` e `importMagneticComposition` operan sobre JSON versionado. `renderMagneticSvg(composition, { theme, labels, background })` genera SVG estático autónomo. Labels y fondo son opcionales, con fondo transparente por defecto. El componente editor descarga con fondo de su tema y con la visibilidad actual de etiquetas.

Para sebastianaraos.dev, prepara los tres tarballs desde LAB con `pnpm build:packages` y `pnpm -r --filter './packages/*' pack --pack-destination /ruta/temporal`. Instala las rutas locales en el checkout consumidor y usa overrides para vincular las dependencias internas inéditas, como se indica en la [guía de identidades](IDENTITIES.md#consumo-local-antes-de-publicar). El modo editorial puede seguir ofreciendo los enlaces en paralelo a la infraestructura.

## Rendimiento y límites

La geometría reutiliza los presets y normaliza cada espécimen una vez. Durante arrastre hay un único borrador de posición: React reconcilia las referencias de la escena y los nodos y aristas memoizados conservan sus props salvo la figura activa y sus conexiones incidentes. El modelo completo se valida al confirmar una operación. El límite es de 200 nodos, 600 conexiones y 512.000 caracteres JSON. El número de piezas, enlaces, botones y zonas HTML crece con el tamaño de la composición. Revisa el tamaño táctil de las piezas y usa la vista textual para grafos densos en móvil.

`node scripts/measure-magnetic.mjs`, con los paquetes compilados, mide medianas del modelo en Node. Playwright registra intervalos de fotogramas y mutaciones SVG durante 18 desplazamientos efectivos del ratón sobre tres pizarras de prueba. La evaluación de Chromium automatizado es una muestra local. La revisión con lectores de pantalla y dispositivos táctiles físicos permanece pendiente.

| Nodos / conexiones | Generación y validación | Todas las rutas | Posición y rutas incidentes | Exportación SVG | JSON / SVG |
| --- | ---: | ---: | ---: | ---: | ---: |
| 10 / 13 | 0,022 ms | 0,009 ms | 0,003 ms | 0,046 ms | 3.008 / 3.063 B |
| 50 / 85 | 0,090 ms | 0,016 ms | 0,001 ms | 0,215 ms | 16.930 / 18.707 B |
| 150 / 275 | 0,280 ms | 0,046 ms | 0,001 ms | 0,702 ms | 53.297 / 59.662 B |

Por arrastre de muestra, Chromium registró **17 actualizaciones de geometría** en los tres tamaños. El SVG contenía 92, 540 y 1.700 elementos. Los intervalos medianos entre fotogramas fueron de aproximadamente 8,3 ms y el percentil 95 de 9,0–9,3 ms en la ejecución local. Estos intervalos corresponden al reloj de animación de Chromium en esa máquina y no son mediciones de latencia táctil física.

Con esbuild minificado y React externo, exportar `TramaMagneticSurface` produjo **10.783 bytes gzip**. La entrada del motor de prueba, con validación, rutas, posicionamiento y SVG/JSON, produjo **4.848 bytes gzip**. La inspección del bundle no encontró el motor de patrones ni Studio en esas entradas. La historia completa de Magnetic ocupó **11,45 kB gzip**. No se añadió ninguna dependencia externa.
