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

## Salud Territorial

La historia **LAB → Salud Territorial → Explorar** reúne filtros, cifras, gráfico, tabla accesible, procedencia, metodología y descargas. Trabaja con datos explícitamente ficticios. Los filtros de territorio y período alimentan una sola selección de filas. «Restablecer filtros» recupera junio de 2026 y todos los territorios en la historia principal.

- **Carga** y **Error** simulan la solicitud y permiten completarla o reintentar con un botón.
- **Vacío** abre julio de 2026, sin registros. **Rezago** abre abril de 2026, con fecha de corte del 30 de abril.
- El indicador usa **completadas ÷ programadas × 100**. La tasa conjunta pondera por el denominador y requiere que todas las filas seleccionadas permitan calcularla. Cada período muestra su fecha de corte y procedencia. Las descargas se habilitan cuando hay filas.

### Contrato de descarga

Las historias publicadas **Datos → DownloadData → Csv / Json** conservan sus nombres y formatos originales. En esas muestras, `cobertura_pct` y `coverage` representan porcentajes en escala de 0 a 100. La página Salud Territorial produce archivos `salud-territorial-ficticia-AAAA-MM-TERRITORIO.csv` y `.json`. Ambos están codificados en UTF-8 sin BOM. El CSV usa comas, finales de línea CRLF y punto decimal.

| CSV | JSON | Significado |
| --- | --- | --- |
| `id`, `territorio_ficticio` | `territorios[].id`, `territorios[].name` | Identificador y nombre del territorio |
| `atenciones`, `programadas` | `territorios[].visits`, `territorios[].scheduled` | Numerador y denominador |
| `cobertura_pct`, `estado` | `territorios[].coverage`, `territorios[].status` | Tasa en escala de 0 a 100 y estado de la fila |
| `unidad`, `periodo`, `fecha_corte`, `fuente`, `ficticio` | Campos del mismo nombre en la raíz | Unidad `%`, mes ISO, fecha ISO de corte, procedencia y marca de ficción. El CSV repite esos metadatos por fila. |

| Estado | Conteos y tasa |
| --- | --- |
| `observed` | Conteos y tasa numéricos. Una tasa de `0` indica cero atenciones completadas sobre un denominador positivo. |
| `missing` | Conteos y tasa ausentes en el corte. |
| `zero_denominator` | Ambos conteos son `0` y la tasa es indefinida. |
| `suppressed` | Conteos y tasa reservados. |

Un valor ausente, indefinido o reservado se escribe como celda vacía en CSV y `null` en JSON. El campo de estado conserva la distinción.

### Identidad compartida

La historia **LAB → Identidad → Salud Territorial** muestra la firma de cuatro celdas con giro de −9°, una acción primaria, un enlace subrayado y una superficie en cada tema. Space Grotesk estructura titulares, Inter sostiene el texto de lectura y JetBrains Mono distingue cifras y metadatos.

| Rol LAB | Claro | Oscuro |
| --- | --- | --- |
| Fondo y tinta | Blanco puro `#FFFFFF` con carbón `#101010` | Carbón `#101010` con blanco puro `#FFFFFF` |
| Superficie de lectura | `#F2F2F2` con texto carbón | `#202020` con texto blanco |
| Acción primaria | Lima eléctrico `#C6FF00`, texto y borde carbón | Lima eléctrico `#C6FF00` con texto carbón |
| Enlace y foco | Enlace carbón subrayado, foco carbón | Enlace blanco subrayado, foco lima eléctrico |
| Barras de cobertura | Relleno lima con límite carbón ante la pista | Relleno y límite lima ante la pista carbón suave |

Sala Cuna conserva su favicon e imagen social como recursos de producto. El tema de compatibilidad usa su lima `#C5FA43` y sus fondos `#101210` y `#191D18`. Los neutros de LAB y el lima eléctrico identifican Salud Territorial.

Las comprobaciones automatizadas usan Chromium y axe. Incluyen contraste calculado sobre CSS renderizado, navegación por teclado y escritura y lectura de descargas en disco. La experiencia con lectores de pantalla se verifica por separado en una sesión manual.
