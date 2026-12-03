# Roadmap de TRAMA

Cada fase termina con una revisión de criterios y evidencias. La Fase 01 comienza tras la aprobación del usuario y la entrega de la fuente visual.

| Fase | Estado y dependencia | Entrega y evidencia de cierre |
| --- | --- | --- |
| 00 · Auditoría | Completada | Estructura, contratos, fuentes verificadas y ADR preliminar. Línea base: `pnpm check` y 55 pruebas en Chromium correctas. |
| 01 · Geometría | Completada. Geometría canónica aprobada y comparación archivada. | Registrar origen y revisión del recurso. Vectorizar módulo, incisiones y núcleo. Documentar retícula y pivote. Superponer raster y SVG y revisar simetría, contornos, límites, separación y transformaciones con pruebas unitarias. |
| 02 · Identidades | Implementada; pendiente de aprobación visual de la galería | Siete presets distinguibles por forma, componentes React, modos claro/oscuro/monocromo y exportación SVG. Verificar SSR, IDs, 16–256 px y ausencia de recortes o colisiones. |
| 03 · Patrones | Pendiente de aprobación de Fase 02 | Repetición axial, bidimensional y radial, reflexión/rotación alternada, desfase, espaciado y paleta. Verificar patrones mixtos, continuidad, límites y SVG independiente. |
| 04 · Studio | Pendiente del contrato serializable | Constructor de Storybook con presets, posición/orientación, módulo y núcleo, retícula, fondo y tamaños. Validar cambios en vivo, restablecimiento, copia de API, SVG y round-trip JSON tanto con teclado como con puntero. |
| 05 · Superficie | Pendiente de retícula, modelo y aprobación del ADR | Gramática Post-SYNCO y ejemplos predefinidos. Verificar arrastre táctil, teclado, selección, rutas ortogonales, ajuste, clamping, persistencia, reinicio y exportación/importación. Edición de conexiones, agrupación, zoom e historial quedan para incrementos posteriores. |
| 06 · Movimiento | Pendiente de presets y estados | Transiciones finitas de ensamblaje, separación y cambio de identidad. Verificar geometría, interrupción y alternativa quieta con `prefers-reduced-motion`. |
| 07 · Integración | Pendiente de cierres anteriores | Documentar API, integración y restricciones. Revisar contraste, fidelidad, lector de pantalla, artefactos ESM/CSS y consumo externo con React 18/19. Preparar Changesets y changelog. La publicación queda sujeta a autorización. |

## Riesgos y decisiones abiertas

- **Fidelidad.** Registrar la imagen aprobada, su procedencia y las variantes autorizadas. Si el raster carece de resolución suficiente para medir incisiones y vacíos, resolver con el usuario antes de fijar proporciones.
- **Solapamientos y recortes.** Fijar rangos, persistir parámetros canónicos y probar contornos, no solo coordenadas de anclaje. Medir espesor legible de la incisión antes de decidir variantes para tamaños pequeños.
- **Compatibilidad.** Aislar la paleta, exportaciones y estilos. Verificar el peso incremental y el funcionamiento en React 18/19 y SSR sin afectar el empaquetado de LAB.
- **Importaciones.** Limitar cardinalidad y tamaño antes de renderizar, validar datos y considerar migraciones de esquema solo con casos concretos.
- **Accesibilidad.** El arrastre, contraste y SVG requieren validación manual además de automatización. El texto contextual y los controles alternativos deberán conservar equivalencia con el lienzo.
- **Procedencia y distribución.** Confirmar licencia de distribución, atribución de la pieza aprobada, fuentes visuales de ECOM y la referencia industrial específica a Machitún si corresponde.
