# TRAMA · Geometría canónica

La fuente disponible es [trama-personal.svg](reference/trama-personal.svg), suministrada por el usuario como primera vectorización. La copia conserva sus 728 bytes y su SHA-256 `394191f1ed3f6f845bcb998ed3e8171d151a26b35d68b16b013efcf569959d5c`. El SVG carece de dimensiones intrínsecas en píxeles. La [captura original aprobada](reference/trama-original.png), entregada por el usuario el 3 de diciembre de 2026, se conservó byte a byte. Tiene 1536 × 1024 píxeles y SHA-256 `690f03e932849de9acd0b03757a6473ca2bad985f8a1561067eb43f8a4759b20`. Las medidas de la tabla describen el candidato.

La revisión visual aprobó este SVG y su normalización por simetría rotacional exacta. Es una reinterpretación vectorial normalizada de la captura original. Se conservan las incisiones de 186 unidades y el núcleo lima; la exploración de incisiones cortas queda como evidencia histórica.

## Retícula, contorno y núcleo

| Magnitud | Unidades SVG |
| --- | --- |
| Coordenadas y pivote | Origen en `(0, 0)`, x hacia la derecha, y hacia abajo. Una unidad del SVG equivale a una unidad de la retícula de medición. |
| Marco | `viewBox="-360 -360 720 720"` y límites de la silueta `[-322, 322]` en ambos ejes. Margen exterior de 38 por lado. |
| Módulo norte | 22 vértices, simetría respecto de x = 0, caja de 248 × 259 entre x = ±124, y = −322 a −63. |
| Escalones | Anchos completos sucesivos de 112, 248, 124 y 206 antes del tramo inclinado. Los niveles de comienzo respectivos son −322, −256, −189 y −154. |
| Diagonales | De `(103, −145)` a `(20, −63)` y su reflejo. Desplazamientos absolutos de 83 y 82, aproximadamente 44,65° respecto del eje horizontal. |
| Incisión | Abertura central de 30 de ancho y 186 de largo, desde y = −249 hasta la abertura en y = −63. Cada lado termina en un segmento horizontal de 5 unidades. |
| Núcleo | Cuadrado independiente de 72 × 72 centrado en el origen. Su lado ocupa el 10 % del marco. |
| Espacios negativos | Separación mínima módulo–núcleo de 27 y entre módulos adyacentes de aproximadamente 59,40, medidas entre sus contornos. |

La [lámina de revisión](revision-geometrica.html) muestra el candidato, la reconstrucción, la superposición, la retícula de inspección, el módulo, el núcleo y las variaciones exploratorias. El paso visual de 36 en la lámina ayuda a inspeccionar el dibujo. Los vértices conservan todas sus coordenadas originales. La lámina incluye el original completo, su vista alineada y mapas de diferencias.

## Motor interno

`packages/brand/src/trama/` contiene el módulo fundamental, el núcleo, transformaciones puras, el modelo de composición y su renderizador. La matriz rota la unidad por 0°, 90°, 180° y 270°. El motor aplica escala y reflexión en el marco del módulo, separación en su eje local, rotación y traslación individuales y la rotación global sobre el origen. `reflectX` invierte la coordenada x y `reflectY` la coordenada y. El núcleo permanece centrado con su rotación individual más la global.

`candidateMatrix()` crea el modelo canónico. `compositionShapes()` calcula sus polígonos y `renderCompositionSvg()` exporta una representación determinista sin IDs. El resultado calcula un marco ajustado con margen opcional y admite el marco candidato si todas las figuras caben. `importComposition()` y `serializeComposition()` validan el esquema 1, cotas de entrada, colores hexadecimales e identificadores únicos. El motor permite explorar composiciones arbitrarias; la comprobación de intersección actual verifica la matriz candidata en las pruebas. La revisión visual aprobó la geometría para su integración pública en Fase 02.

Con librsvg, los archivos PNG de 720 × 720 renderizados a partir del candidato y de la reconstrucción resultaron idénticos byte a byte. Esta evidencia verifica la reconstrucción del SVG suministrado. La fidelidad a la captura se evalúa por separado a continuación.

## Comparación con el original

Segmenté en el PNG las piezas claras y el núcleo lima por separado. Para los módulos usé un mínimo de 145 en los tres canales RGB y una diferencia entre canales menor de 65. Para el núcleo usé G ≥ 130, G − R ≥ 20 y G − B ≥ 65. Alineé el centro del núcleo original, `(768,5; 510,5)` en coordenadas de bordes de píxel, con el origen del SVG. El promedio de los diámetros originales es 644 px, igual al diámetro vectorial de 644 unidades. Apliqué esa escala uniforme, sin estirar los ejes. Las medidas de la captura son aproximadas por la segmentación, la textura y el antialiasing.

| Rasgo | Captura alineada | Candidato |
| --- | --- | --- |
| Silueta total | 636 × 652 px; eje vertical 16 px más largo | 644 × 644; simetría exacta |
| Escalón exterior y ancho mayor | Norte/sur 113 y 252–253 px; este/oeste 108 y 245 px, medidos en cortes transversales | 112 y 248 |
| Escalón intermedio | Norte/sur ≈126 px; este/oeste 113 px | 124 |
| Incisión | Boca de 30–32 px. Fondo a 249–250 px del centro verticalmente y a 238 px horizontalmente. Extremos interiores de los módulos a 62–64 px del centro. | Ancho de 30; fondo a 249 y extremo interior a 63 |
| Separación radial respecto del núcleo | ≈27–29 px en las puntas interiores | 27 |
| Núcleo | Caja de 71 × 71 px; centro medido en `(768,5; 510,5)` | Cuadrado centrado de 72 × 72, lima `#C7F36B` |

En el marco de 720 × 720, los módulos obtuvieron **93,40 % de IoU** (área común dividida por el área de la unión) y el núcleo **96,33 %**. Las franjas del mapa muestran el compromiso de usar una sola unidad con cuatro giros frente a los distintos anchos y largos de los brazos del raster. El color visible en la captura tiene textura y valores distintos del SVG. La evaluación usa máscaras geométricas y el núcleo de identidad conserva `#C7F36B`.

La única variante explorada acorta la incisión de 186 a 181 unidades, llevando su fondo de −249 a −244 en el módulo norte. Con cuatro giros exactos reduce el mayor desajuste del fondo de 11 a 6 unidades y lleva el IoU de módulos de 93,40 % a 93,42 %. La aprobación mantuvo el candidato original: el aumento de 0,02 puntos porcentuales no justificó cambiar las incisiones.
