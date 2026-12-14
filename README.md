# LAB Design System v0.2.0

Sistema de diseño de seba.araos / LAB para tecnología cívica, datos abiertos y transparencia pública. El monorepo pnpm contiene tres paquetes ESM con declaraciones TypeScript.

| Paquete | Contenido |
| --- | --- |
| `@seba-araos/brand` | Firma, símbolo de cuatro celdas, fuentes locales y recursos originales de Sala Cuna |
| `@seba-araos/tokens` | Temas claro, oscuro y de compatibilidad, JSON y adaptador Tailwind v4 |
| `@seba-araos/ui` | Primitivas, presentación de evidencia y estructura editorial para React 18 y 19 |

Consulta [el catálogo publicado](https://lab.sebastianaraos.dev/) y la [guía de LAB UI v0.2.0](docs/lab-ui-0.2.md) para ver componentes, contratos y despliegue.

## Desarrollo

Usa Node 24 y pnpm 10.32.1. El monorepo exige pnpm y versiona un único lockfile, `pnpm-lock.yaml`.

```sh
pnpm install --frozen-lockfile
```

| Comando | Resultado |
| --- | --- |
| `pnpm dev` | Sirve la demo en el puerto 5173 |
| `pnpm build` | Compila los tres paquetes y la demo |
| `pnpm lint` | Ejecuta la configuración compartida de ESLint sobre paquetes, aplicaciones, scripts y pruebas |
| `pnpm typecheck` | Valida los tipos de los paquetes, aplicaciones y pruebas |
| `pnpm test` | Ejecuta las pruebas unitarias |
| `pnpm storybook` | Sirve Storybook en el puerto 6006 |
| `pnpm build-storybook` | Genera el Storybook estático en `apps/storybook/storybook-static/` |
| `pnpm check` | Ejecuta lint, typecheck, test, build y build-storybook en ese orden |
| `pnpm test:a11y` | Compila Storybook y prueba accesibilidad y teclado en Chromium tras instalarlo con `pnpm exec playwright install chromium` |
| `pnpm changeset` | Registra un cambio para una entrega futura |

Para ejecutar scripts en todos los paquetes con una entrada propia usa `pnpm -r run lint`. Para compilar únicamente Storybook desde la raíz usa `pnpm build-storybook`.

GitHub Actions ejecuta `pnpm check` y luego las pruebas de accesibilidad. Consulta [la guía de arquitectura y consumo](docs/arquitectura.md) para ver los contratos y el alcance de la validación.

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

## LAB Experiments

LAB Experiments es un espacio de investigación y exploración de las capacidades gráficas, geométricas e interactivas del sistema de diseño.

### EXP.001 — TRAMA Invaders

Videojuego experimental inspirado en los arcades clásicos, construido utilizando los módulos geométricos originales de TRAMA Core.

La experiencia explora la aplicación de una identidad visual modular en entornos dinámicos, mediante renderizado vectorial, movimiento, interacción y transformaciones geométricas.

- TypeScript y Canvas 2D.
- Geometrías canónicas de TRAMA Core.
- Temas claro y oscuro.
- Renderizado HiDPI.
- Controles de teclado y táctiles.
- Documentación interactiva en Storybook.

Estado: Experimental · v0.1.0.
