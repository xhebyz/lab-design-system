# ADR 001 · Representación de Magnetic Surface

**Estado:** adoptada para Magnetic. Revisión manual de tecnología asistiva y tacto físico pendiente.

La superficie edita posiciones y relaciones y recalcula conexiones rectas u ortogonales. El modelo en unidades de retícula debe tener la misma semántica en React, JSON y SVG. La interacción debe ser posible con puntero, táctil y teclado.

| Alternativa | Tamaño y rendimiento | Accesibilidad y táctil | Geometría y mantenimiento |
| --- | --- | --- | --- |
| SVG nativo + React LAB | Cero paquetes nuevos. Actualización focalizada de posiciones y aristas; rendimiento aún por medir. | Pointer Events y captura gestionan arrastre y cancelación. Requiere controles HTML, selección, anuncios y pruebas manuales. | Control directo de coordenadas, formas y rutas. LAB asume mantener interacción y persistencia. |
| React Flow | Añade un motor de diagramación y dependencias transitivas; tamaño sin medir. Dispone de mecanismos para diagramas amplios. | Soporte de foco, movimiento por teclado y mensajes accesibles. Las pruebas táctiles seguirían siendo necesarias. | Nodos y aristas personalizables. Aporta capacidades útiles si crece a creación de grafos y zoom, a cambio de integrar su modelo y estilo. |
| dnd-kit | Añade una capa de arrastre y sensores; tamaño sin medir. | Sensores para puntero, táctil y teclado. Requiere describir la relación entre movimiento y conexiones. | Conserva la geometría del renderizador propio. Retícula, aristas y exportación siguen a cargo de TRAMA. |
| Capacidades actuales de LAB | Infraestructura de build, pruebas y componentes ya disponibles. | Botones, foco y regiones reutilizables. | No hay un editor de grafos existente; el panel podrá reutilizar los controles LAB sobre SVG. |

Adoptar **SVG nativo con controles HTML**. El SVG dibuja formas y conexiones; las listas y el editor proporcionan el equivalente accesible. Las zonas de agarre HTML restringen la captura táctil a las piezas y el resto de la superficie conserva el desplazamiento normal. El motor puro calcula retícula, límites y rutas. La persistencia del modelo JSON es optativa y la exportación es explícita. Consulta [Magnetic](../MAGNETIC.md) para contratos y mediciones.

Reevaluar si las pruebas muestran problemas de captura táctil, mantenimiento, rendimiento o accesibilidad en el tamaño esperado, o si la siguiente fase necesita edición de aristas, zoom o desplazamiento complejo. Comparar tiempo de interacción y delta comprimido del bundle del mismo prototipo. La decisión final exige teclado, táctil y lector de pantalla. [Accesibilidad de React Flow](https://reactflow.dev/learn/advanced-use/accessibility), [Sensores de dnd-kit](https://dndkit.com/react/guides/sensors/).
