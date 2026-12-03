# ADR 001 · Representación de Magnetic Surface

**Estado:** propuesta en Fase 00, sujeta a prueba en Fase 05.

La superficie inicial edita posiciones de nodos predefinidos y recalcula conexiones ortogonales. El modelo en unidades de retícula debe tener la misma semántica en React, JSON y SVG. La interacción debe ser posible con puntero, táctil y teclado.

| Alternativa | Tamaño y rendimiento | Accesibilidad y táctil | Geometría y mantenimiento |
| --- | --- | --- | --- |
| SVG nativo + React LAB | Cero paquetes nuevos. Actualización focalizada de posiciones y aristas; rendimiento aún por medir. | Pointer Events y captura gestionan arrastre y cancelación. Requiere controles HTML, selección, anuncios y pruebas manuales. | Control directo de coordenadas, formas y rutas. LAB asume mantener interacción y persistencia. |
| React Flow | Añade un motor de diagramación y dependencias transitivas; tamaño sin medir. Dispone de mecanismos para diagramas amplios. | Soporte de foco, movimiento por teclado y mensajes accesibles. Las pruebas táctiles seguirían siendo necesarias. | Nodos y aristas personalizables. Aporta capacidades útiles si crece a creación de grafos y zoom, a cambio de integrar su modelo y estilo. |
| dnd-kit | Añade una capa de arrastre y sensores; tamaño sin medir. | Sensores para puntero, táctil y teclado. Requiere describir la relación entre movimiento y conexiones. | Conserva la geometría del renderizador propio. Retícula, aristas y exportación siguen a cargo de TRAMA. |
| Capacidades actuales de LAB | Infraestructura de build, pruebas y componentes ya disponibles. | Botones, foco y regiones reutilizables. | No hay un editor de grafos existente; el panel podrá reutilizar los controles LAB sobre SVG. |

Prototipar **SVG nativo con controles HTML**. El SVG mostrará formas y conexiones. Los controles accesibles representarán la selección y permitirán mover una figura por pasos, además del arrastre; los cambios de posición se anunciarán con moderación. La retícula, el clamping y las rutas serán funciones puras. Persistir un modelo JSON validado y versionado por superficie. Ante almacenamiento no disponible o inválido, iniciar desde un preset y permitir exportación explícita.

Reevaluar si las pruebas muestran problemas de captura táctil, mantenimiento, rendimiento o accesibilidad en el tamaño esperado, o si la siguiente fase necesita edición de aristas, zoom o desplazamiento complejo. Comparar tiempo de interacción y delta comprimido del bundle del mismo prototipo. La decisión final exige teclado, táctil y lector de pantalla. [Accesibilidad de React Flow](https://reactflow.dev/learn/advanced-use/accessibility), [Sensores de dnd-kit](https://dndkit.com/react/guides/sensors/).
