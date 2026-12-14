## [0.3.0] — 2026-12-14

### LAB Arcade — Experimento 001: TRAMA Invaders

Primera experiencia lúdica construida utilizando la geometría canónica de TRAMA Core.

#### Added

- Motor de videojuego desarrollado en TypeScript.
- Renderizado vectorial mediante Canvas 2D.
- Naves generadas a partir de los presets oficiales de TRAMA.
- Soporte para pantallas HiDPI y Retina.
- Temas claro y oscuro basados en los tokens oficiales.
- Retícula técnica con niveles de referencia.
- Proyectiles con estelas segmentadas.
- Sistema de puntuación, vidas y niveles progresivos.
- Controles de teclado y dispositivos táctiles.
- Activación mediante código Konami y cinco clics sobre el isotipo LAB.
- Carga diferida del experimento.
- Historias interactivas en Storybook.

#### Architecture

El experimento consume las APIs públicas de TRAMA Core sin modificar los contratos de los paquetes Brand, Tokens y UI.

LAB Arcade permanece aislado de los paquetes distribuibles del sistema de diseño.