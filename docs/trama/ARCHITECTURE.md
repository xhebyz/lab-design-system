# Arquitectura propuesta

## Diagnóstico

| Área | Estado en la Fase 00 |
| --- | --- |
| Workspace | pnpm 10.32.1 con lockfile único, versión estricta y proyectos en `apps/*` y `packages/*`. Node 24 recomendado y usado en CI. La ejecución local usó Node 26.13.1. |
| Paquetes | `brand@0.1.0` contiene firma, marca SVG, fuentes locales y recursos de Sala Cuna. `tokens@0.1.0` ofrece CSS, JSON y adaptador Tailwind. `ui@0.2.0` ofrece componentes React, CSS y una hoja opcional para KaTeX. |
| Convenciones | ESM, TypeScript 5.9.3 estricto con NodeNext en paquetes, declaraciones compiladas por `tsc`, subrutas públicas explícitas y CSS declarado como efecto secundario. React 18/19 es peer de UI. Apps con React 19.3.1 y Vite 7.3.8. |
| Documentación | Markdown en `docs/` y Storybook 10.2.8 con historias TSX, addon de documentación y axe. La portada y Salud Territorial muestran cómo componer los componentes y descargar archivos. La demo es privada. |
| Dependencias reutilizables | Fontsource para tipografía local. `Button`, `Section`, `DownloadData` y patrones de estado/foco en UI y Storybook. Radix Slot y KaTeX son dependencias actuales de UI y no forman parte del motor TRAMA. |
| Validación | ESLint 9.39.5 con TypeScript, React Hooks y JSX Accessibility. Contratos TSX, `node:test`, Playwright 1.58.2 y axe 4.14.1. CI en Ubuntu 24.04/Node 24 valida en PR y en push a main. |
| Distribución | Changesets 2.31.1, paquetes con archivos publicados explícitos. La guía de v0.2.0 documenta `pnpm build-storybook` y `apps/storybook/storybook-static` para Cloudflare Pages. En el workspace no hay workflow de publicación. |
| Compatibilidad | Los temas LAB claro, oscuro y compatibilidad, las rutas de Storybook, los exports públicos y el inventario de Sala Cuna son contratos existentes. `components/` es material histórico fuera de la compilación y del lint normal. |

## Integración y límites

Propongo entradas aditivas `@seba-araos/brand/trama` para geometría y SVG, `@seba-araos/tokens/trama` y `@seba-araos/tokens/trama.css` para los valores específicos, y `@seba-araos/ui/trama` para React. Los estilos de la interfaz tendrán una entrada CSS optativa si son necesarios. Las aplicaciones cargarán esas entradas igual que cualquier consumidor. Studio y las demostraciones de la superficie vivirán en Storybook. La lógica pura de nodos y conexiones podrá compartirse junto al motor de identidad, mientras el componente reutilizable y su acceso por teclado se expondrán desde UI.

El orden de construcción propuesto es tokens, brand, UI y Storybook. Cada capa importa únicamente de capas anteriores. El motor de brand podrá recibir colores por parámetro e importar valores por defecto de tokens. Los consumidores del motor podrán generar SVG en Node sin navegador ni React. Los exports de TRAMA se incorporarán cuando cada contrato esté verificado.

```text
packages/
  tokens/src/trama.ts                 # roles cromáticos y constantes de presentación
  tokens/trama.css                    # alcance y variantes explícitos
  brand/src/trama/
    index.ts                          # API de motor
    geometry.ts                       # vectores, matrices, límites y retícula
    symbols.ts                        # contorno canónico con incisiones y núcleo
    composition.ts                    # reglas, colocación, colisiones y viewBox
    presets.ts                        # identidades como datos
    patterns.ts                       # repetición y transformaciones por celda
    serialization.ts                  # JSON validado y representación SVG
    magnetic.ts                       # futuro modelo de nodos y conexiones
  ui/src/trama/
    index.ts                          # componentes y tipos públicos
    symbol.tsx
    pattern.tsx
    identity.tsx
    magnetic-surface.tsx              # fase 05, SVG y controles HTML
apps/storybook/src/trama/              # historias, Studio y pruebas visuales
tests/trama*.test.mjs                  # contratos y motor puro
tests/trama*.spec.ts                   # integración y accesibilidad
docs/trama/
```

Los nombres y fronteras de archivo se ajustarán al tamaño real de cada módulo. La geometría seguirá un único origen y un pivote explícito. El contorno y las incisiones conservarán sus anillos y regla de relleno. Las transformaciones tendrán orden documentado y la retícula se aplicará a las coordenadas de colocación para conservar la silueta. El viewBox saldrá de los límites transformados, incluidos núcleo y margen. La validación geométrica comprobará intersección de contornos por separado de sus cajas, que sirven para descartar candidatos rápidamente. Agregar y quitar módulos editará la composición. Las operaciones de sustracción que afecten a un contorno se representarán con anillos y una regla de relleno explícita.

El documento JSON tendrá `schemaVersion` independiente de la versión del paquete. Los importadores tratarán la entrada como `unknown` y comprobarán estructura, cotas, valores finitos, identificadores únicos y colores permitidos. Habrá un fallo explícito ante versiones desconocidas. El exportador escapará texto, usará colores resueltos para que el archivo se sostenga solo y generará SVG a partir del modelo validado. El componente React mantendrá nombres accesibles cuando el símbolo aporte información y usará `aria-hidden` cuando acompañe un rótulo equivalente. Las instancias y la hidratación deberán conservar referencias SVG sin colisiones.

## Dependencias y release

Objetivo inicial: cero dependencias de ejecución nuevas. Usar TypeScript, SVG, Pointer Events, APIs de almacenamiento y archivos del navegador, React y las herramientas existentes. El ADR de superficie identifica cuándo reevaluar una biblioteca. Revisar el delta real de empaquetado y rendimiento cuando exista un prototipo.

Usar Changesets y versiones de los paquetes que ganen API, con un incremento menor aditivo propuesto. La versión de esquema empieza en `1` cuando se consolide el primer contrato. Los paquetes podrán evolucionar a ritmos distintos dentro del monorepo. Verificar en fase 07 instalación desde tarballs locales, subrutas, tipos y consumidores React 18/19. Confirmar licencia y permisos del original antes de preparar distribución pública. La adopción en otros productos quedará a cargo de cada consumidor.

## Plan de pruebas

Línea base local en `7085821`: `pnpm check` pasó lint, tipos, 7 pruebas unitarias y compilaciones de paquetes, demo y Storybook. `pnpm test:a11y` pasó las 55 pruebas en Chromium. La compilación emitió avisos de tamaño de chunks de Storybook y de obsolescencia de `module.register()` en Node 26. La referencia de comparación es esta ejecución anterior al código de TRAMA.

- **Motor.** Casos conocidos e invariantes para traslación, rotación, reflexión, escala positiva, retícula, límites y ausencia de recortes. Validar rotación de 90°, espacios negativos, núcleo independiente y colisiones en presets. Probar determinismo, simetrías, patrones combinados y round-trip JSON/SVG.
- **Contratos.** Rechazar versiones futuras, IDs repetidos, números fuera de rango, conexiones inválidas y cargas grandes. Probar SSR, múltiples instancias, imports ESM y compatibilidad React 18/19.
- **Integración.** Storybook y Playwright para importación, descarga efectiva, restablecimiento, transición de preset, persistencia, teclado y puntero. Ejercitar arrastre táctil y cancelación, además de alternativas para mover figuras sin arrastrar.
- **Visual y accesibilidad.** Revisar PERSONAL sobre el original aprobado y capturas a 16, 24, 32, 48, 64, 128 y 256 px. Revisar claro, oscuro, monocromo, patrones, Studio, superficie y movimiento reducido. Usar axe, contraste calculado y recorrido manual con lector de pantalla.
