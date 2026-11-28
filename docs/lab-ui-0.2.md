# LAB UI v0.2.0

seba.araos / LAB organiza sus componentes alrededor de evidencia pública. La portada muestra una pregunta, una cifra, su contexto territorial y los datos que permiten interpretarla. Usa una composición asimétrica, reglas de separación, Space Grotesk para titulares, Inter para lectura y JetBrains Mono para cifras y metadatos. El manager de Storybook, su favicon y la portada reutilizan el símbolo versionado de cuatro celdas a −9°. La procedencia del símbolo se registra en la [guía de arquitectura](arquitectura.md).

## Consumir los componentes

```tsx
import { DataFreshness, DataSource, Metric } from '@seba-araos/ui'
import '@seba-araos/tokens/styles.css'
import '@seba-araos/ui/styles.css'

export function Coverage() {
  return (
    <section data-brand="lab" data-theme="light">
      <p>Datos ficticios de atención primaria</p>
      <Metric label="Cobertura de Costa Norte" value="80" unit="%" context="960 de 1.200 atenciones programadas" />
      <DataFreshness status="current" updated={{ dateTime: '2026-06-30', label: '30 de junio de 2026' }} />
      <DataSource title="Registro sanitario de demostración" publisher="Observatorio territorial ficticio" />
    </section>
  )
}
```

Importa `@seba-araos/brand/fonts.css` para usar las fuentes locales y `@seba-araos/ui/math.css` si renderizas `Formula`. El tema se activa en un contenedor con `data-brand="lab"` y `data-theme="light"` o `data-theme="dark"`. Sigue disponible el tema `compat` de v0.1.0.

| Componente | Contrato y variantes |
| --- | --- |
| `Metric` | Etiqueta, valor formateado, unidad y contexto. Los ejemplos muestran conteo, tasa y ausencia de dato. |
| `MetricComparison` | Base, corte actual, cambio y dirección suministrados por la aplicación. Comunica ascenso, descenso y estabilidad mediante texto. Usa unidades comparables. |
| `DataSource` | Título y responsable. Enlace, licencia y descripción opcionales. Publica un enlace cuando haya un destino estable. |
| `DataFreshness` | Estado actualizado, rezagado o desconocido. El consumidor decide el estado y suministra una fecha legible y su valor ISO. |
| `Methodology` | Revelación nativa con título, resumen y contenido. Se puede iniciar abierta y operar con Enter o Espacio. |
| `Formula` | LaTeX en bloque o versión compacta. KaTeX produce HTML y MathML con `trust: false` y límites de expansión y tamaño. Un error de sintaxis activa el mensaje alternativo. Incluye una explicación en lenguaje natural para fórmulas que la necesiten. |
| `DataTable<Row>` | Columnas con renderizador, encabezado de fila opcional, estilo numérico, clave estable y mensaje vacío configurable. La tabla conserva su semántica dentro de una región con desplazamiento por teclado. |
| `ChartContainer` | Título, resumen, visualización y alternativa de datos desplegable. Entrega la representación visual como contenido no interactivo y coloca los controles y la información equivalente en la alternativa accesible. |
| `DownloadData` | Enlace a un archivo ya preparado con etiqueta, nombre, formato y tamaño opcional. Usa un recurso del mismo origen, un Blob o una URL de datos para que el navegador respete el nombre sugerido. |
| `TerritorySelector` | Select nativo con agrupaciones, etiqueta, descripción, opción inicial y variantes habilitada y deshabilitada. Admite las props de un select HTML simple y valores controlados o sin controlar. |
| `ProjectHeader` | Apertura con título, descripción, rótulo y navegación opcional. Ajusta `headingAs` y el enlace actual a la jerarquía del proyecto. |
| `ProjectFooter` | Cierre con firma, descripción, navegación y licencia opcionales. |

El paquete presenta valores entregados por el consumidor. El cálculo, la selección de fechas, los umbrales de vigencia, los catálogos territoriales, los destinos de enlaces y la preparación de archivos pertenecen a la aplicación. Los ejemplos del catálogo y los archivos descargables se identifican como ficticios y no representan un registro sanitario oficial.

## Compatibilidad y despliegue

`@seba-araos/ui` pasa a 0.2.0. Sus entradas ESM, tipos, CSS y peer dependency de React 18/19 conservan el contrato anterior. `Button`, `Badge`, `Section`, las historias de primitivas, `@seba-araos/brand` y `@seba-araos/tokens` mantienen sus interfaces.

Cloudflare Pages puede seguir compilando desde la raíz con `pnpm build-storybook` y sirviendo `apps/storybook/storybook-static`. El mismo artefacto contiene la portada, el manager, las historias, la documentación automática y sus recursos locales. Las rutas conservan los parámetros de Storybook, incluidos los enlaces existentes a `lab-ui-primitivas`. No se requiere un servidor de aplicación.

`pnpm check` valida el workspace y genera el catálogo. `pnpm test:a11y` sirve ese artefacto localmente y cubre los 12 componentes con axe en claro a 320 px y oscuro a 1200 px. También verifica apertura por teclado, foco, MathML, filtrado, descargas y navegación. Las pruebas usan Chromium y la versión de React de las aplicaciones. Siguen pendientes pruebas manuales con lectores de pantalla y una matriz de navegadores.
