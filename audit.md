# Auditoría de identidad y código
## seba.araos / LAB · Sala Cuna Abierta

Se revisaron el árbol versionado y su historial disponible, los puntos de entrada, componentes, estilos, recursos, pruebas, configuración y dependencias directas. El inventario registra la revisión Git, las rutas y el SHA-256 de cada copia.

## Identidad y procedencia

| Hallazgo | Evidencia | Destino |
| --- | --- | --- |
| Icono maestro original de LAB | Sin archivo, referencia nominal ni evidencia de atribución en el árbol o historial disponible | `@seba-araos/brand`, pendiente de incorporar el maestro |
| Marca de Sala Cuna Abierta | `Brand` en `src/components/layout/Header.tsx`. Rótulo tipográfico con firma @seba.araos y componente CSS de cuatro celdas, 30 × 30 px, giro de −9° y diagonal rellena | `@seba-araos/brand`, referencia propia del producto |
| Favicon SVG | `public/favicon.svg`. Caja de 64 × 64, fondo #101210, motivo #C5FA43 girado −9°. Declarado en `index.html` | `@seba-araos/brand`, original de Sala Cuna Abierta |
| Imagen social PNG | `public/social.png`. Composición de 1200 × 630 con titular, firma, boletín y cuadrícula. Vite construye la URL de Open Graph y Twitter | `@seba-araos/brand`, recurso del producto |
| Cuadrícula editorial | `Hero.tsx` y `.blueprint` en CSS. 30 celdas, trama de puntos y rayado; decorativa y oculta a tecnologías de asistencia | `@seba-araos/brand`, referencia gráfica |
| Iconos de interfaz | Lucide React en navegación, acciones, métricas y ayudas. Renderizado SVG por la biblioteca | `@seba-araos/ui` |

Se preservan los archivos gráficos encontrados, el JSX de la marca y la hoja de estilos originales. La marca de Sala Cuna y el icono maestro de LAB tienen estados de procedencia distintos. Los recursos gráficos de este inventario son los originales locales; `dist` contiene salidas generadas.

## Sistema visual que existe hoy

- **Space Grotesk Variable** en titulares y marca, con fallback `system-ui, sans-serif`. Los encabezados comparten interletrado de −0.045 em e interlínea 1.04; el hero usa −0.085 em e interlínea 0.85. El título de sección escala de 2.1 a 3.65 rem.
- **Inter Variable** en cuerpo y controles, con fallback `system-ui, sans-serif`. El cuerpo hereda la familia desde la raíz y los párrafos usan interlínea 1.65.
- **JetBrains Mono Variable** en métricas, cifras, insumos monetarios, resultados y metadatos, con fallback `ui-monospace, monospace`. KaTeX carga su propio CSS y sus fuentes para componer fórmulas.
- Las tres tipografías se importan localmente desde Fontsource en `src/app/main.tsx`; se conservan las familias y la configuración original. Las versiones resueltas están en `dependencies.json`.
- La hoja CSS declara 17 variables raíz, 14 sobreescrituras claras y cinco alias de Tailwind. El esquema oscuro parte de #101210, #191D18, #F5F5F0 y #C5FA43; el claro usa sus propios neutros y un verde de mayor contraste. Se conservan los valores completos en `tokens.json`.
- El CSS global fija caja, márgenes, tipografía, enlaces, foco, estados deshabilitados, movimiento y estilos de formularios. La composición editorial usa separadores, números de sección, superficies planas, contrastes fuertes y anchos acotados. Los radios observados van de 2 a 6 px en componentes. La cuadrícula del hero sí incorpora gradientes de trama y varias superficies usan `color-mix()`.
- Tailwind 4 entra por `@import 'tailwindcss'` y el plugin de Vite. Cinco alias `@theme inline` conectan color con las variables. El peso del diseño está en clases CSS propias; Tailwind aporta también utilidades como `sr-only`. `components.json` registra shadcn `new-york`, CSS variables, TSX, neutral, sin prefijo. El botón local combina Radix Slot, clsx y tailwind-merge. El menú móvil usa Radix Dialog.

## Patrones reutilizables

- **UI:** Button, Badge y Section son los candidatos más directos. Header requiere parametrizar navegación y uso de APIs del navegador. Panel, formulario, tabla, cronología y estado informativo existen como CSS y markup distribuido; son candidatos a componentes nuevos.
- **Civic:** métricas con procedencia, clasificación por estado, catálogo de fuentes, cronología legislativa, resultado simulado, comparación de escenarios y explorador con exportación CSV/JSON. Las reglas RSH, precios, fuentes y territorios siguen siendo conocimiento del producto.
- **Charts:** barras horizontales Recharts con lista textual; distribución de financiamiento con flex, leyenda y lista de definiciones; curvas por tramo con guías del inicio del copago y tope, tooltips y tabla de datos. Recharts recibe variables CSS para serie y ejes. Los formateadores actuales usan `es-CL` y CLP.
- **Math:** `Formula` llama a `katex.renderToString` con HTML y MathML. Las fórmulas proceden de constantes y reglas del código. La explicación combina el cálculo con resultados intermedios. Preservar la salida MathML y definir validación explícita para fórmulas que lleguen de fuera.

## Responsividad y accesibilidad observadas

| Condición | Comportamiento |
| --- | --- |
| Base | Grillas de una columna, navegación móvil, componentes de ancho fluido |
| Desde 420 px | Dos columnas para métricas, formulario y filtros; campos anchos ocupan la fila |
| Hasta 519 px | Márgenes laterales reducidos, cabecera de 65 px, menor densidad tipográfica en tablas |
| Desde 680 px | Cuatro columnas para métricas y filtros, dos para fuentes y contenido, etiqueta visible en compartir |
| Hasta 849 px | Resumen compacto de copago visible por encima del formulario. El valor accesible está en el resultado principal |
| Desde 850 px | Menú de escritorio, hero y simulador de dos columnas asimétricas, hasta tres columnas en fuentes |
| Movimiento reducido | Desplazamiento instantáneo y transiciones casi nulas |

El contenedor tiene un máximo de 1200 px. Botones y campos usan un mínimo de 44 px; el foco usa contorno de 2 px con separación de 4 px. Existen enlace de salto, landmarks, etiquetas de formulario, estados de error, anuncio del copago y retorno de foco tras cerrar el diálogo. Los gráficos ocultan el dibujo a tecnologías de asistencia y ofrecen datos textuales. Las pruebas del repositorio cubren teclado y una revisión axe de `main` con contraste desactivado. Esta auditoría es estática y no certifica WCAG. En la migración conviene revisar zoom/reflow, legibilidad de tablas compactas, puntos de foco en tema claro y oscuro, equivalencia de tooltips por teclado y lectura de importes y tablas con tecnologías de asistencia.

## Propuesta LAB

Las seis nuevas primitivas están aisladas bajo `[data-brand="lab"]`. La propuesta conserva las tres familias, prioriza fondos planos y líneas finas, y evita sombras, gradientes y redondeos amplios en los componentes nuevos. La geometría y el color del maestro LAB se preservarán tal como figuren en su archivo al incorporarlo.

Relaciones calculadas en sRGB para colores sólidos:

| Pareja | Contraste | Implicación |
| --- | ---: | --- |
| Carbón / blanco | 19.03:1 | Texto y fondo |
| Carbón / lima | 16.04:1 | Texto oscuro sobre acento |
| Lima / blanco | 1.19:1 | El foco o borde en blanco requiere un indicador adicional de alto contraste |
| Gris neutro / blanco | 4.74:1 | Apto para texto normal en este par |
| Gris neutro / superficie gris | 4.24:1 | Usar carbón para texto normal en esta superficie |
| Rojo crítico / blanco | 4.23:1 | Acompañar el acento con texto carbón e indicación explícita de error |

Referencias originales para comparación: tinta del tema oscuro sobre su fondo 17.21:1; texto secundario sobre superficie oscura 7.35:1; tinta del tema claro sobre su fondo 15.14:1. Estos valores corresponden a pares nominales y no cubren estados con opacidad, mezclas ni contrastes dentro de gráficos.
