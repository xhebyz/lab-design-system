# LAB UI v0.1.0

Monorepo pnpm con tres paquetes ESM con declaraciones TypeScript.

| Paquete | Contenido |
| --- | --- |
| `@seba-araos/brand` | Firma, símbolo de cuatro celdas, fuentes locales y recursos originales de Sala Cuna |
| `@seba-araos/tokens` | Temas claro, oscuro y de compatibilidad, JSON y adaptador Tailwind v4 |
| `@seba-araos/ui` | `Button`, `Badge` y `Section` para React 18 y 19 |

## Desarrollo

Usa Node 24 y pnpm 10.32.1.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm storybook
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:a11y
```

La demo se sirve en el puerto 5173 y Storybook en el 6006. Consulta [la guía de arquitectura y consumo](docs/arquitectura.md) para ver los contratos, la procedencia y el alcance de la validación.

## Extracción original de Sala Cuna

Este archivo documenta la identidad y los patrones encontrados en Sala Cuna Abierta. El ZIP conserva las copias y su procedencia. Los cambios futuros de marca están aislados.

| Entregable | Contenido |
| --- | --- |
| `audit.md` | Hallazgos, tipografía, responsividad, accesibilidad y contraste |
| `inventory.json` | Rutas originales, copias, SHA-256 y destinos por recurso o exportación |
| `tokens.css`, `tokens.json` | Variables originales y primitivas propuestas para LAB |
| `assets/` | Favicon SVG e imagen social PNG de Sala Cuna Abierta, copiados exactamente |
| `components/` | Archivos React originales, hoja CSS y soporte local de las importaciones |
| `dependencies.json` | Rangos declarados, resoluciones del lockfile y dependencias por futuro paquete |
| `migration-plan.md` | Límites de los seis paquetes, orden y criterios de adopción |

## Usar la extracción

- Para consultar la apariencia original, carga `tokens.css` y aplica `data-theme="light"` en la raíz para activar las sobreescrituras claras. La hoja contiene variables, de modo que debes asignarlas a tus reglas de fondo, tinta y tipografía.
- Para ver una copia de los componentes con sus estilos originales, conserva la estructura de `components/`, importa `components/styles/index.css` con Tailwind CSS v4 y resuelve las dependencias indicadas. Esa hoja ya contiene las variables originales y las equivalencias de Tailwind. Si también usas `tokens.css`, evita reordenar las declaraciones originales de tema con respecto a las de tu aplicación.
- Carga las fuentes locales con `@fontsource-variable/space-grotesk`, `@fontsource-variable/inter` y `@fontsource-variable/jetbrains-mono`. Para el ejemplo matemático importa `katex/dist/katex.min.css`.
- Puedes importar `Button` desde `components/components/ui/button.tsx` y `Section` o `Badge` desde `components/components/shared/Section.tsx` dentro de un proyecto React con TSX. El doble nivel conserva las rutas relativas de `src/`. Las secciones de dominio son referencias del producto; su soporte se incluye para conservar las importaciones y no requiere incorporarse al consumidor.
- Para probar los colores propuestos, añade `data-brand="lab"` al contenedor y asigna sus variables `--lab-*` a los estilos de tu prototipo. La propuesta no modifica los alias originales.

El maestro de LAB no figura en las fuentes auditadas. `assets/favicon.svg` es el favicon de Sala Cuna y su etiqueta de procedencia permanece en el inventario. El material se empaquetó a partir de una lista seleccionada de archivos públicos del proyecto y de los documentos de esta extracción.
