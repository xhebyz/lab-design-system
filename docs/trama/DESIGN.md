# Dirección de diseño

**Modernismo cibernético chileno contemporáneo.** La infraestructura se hace visible mediante relaciones, recorridos y unidades repetibles. La silueta, el vacío y la orientación distinguen identidades; el color acompaña la lectura. La interfaz de edición usa superficies planas, jerarquía y coordenadas. El movimiento explica convergencia, separación o cambio de estado y ofrece una alternativa quieta.

## Paletas propuestas

| Rol | Infraestructura cibernética | Post-SYNCO |
| --- | --- | --- |
| Fondo | `#131820` | `#131820` |
| Superficie | `#222A35` | — |
| Tinta | `#F5F7FA` | `#FFFFFF` |
| Primario / núcleo | `#C7F36B` | `#C7F36B` |
| Secundario / nodo | `#658BE5` | `#658BE5` |
| Operación | — | `#A18BDA` |

Los roles de TRAMA tendrán alcance propio e importación optativa. La continuidad con LAB procede de su tipografía y sus componentes; los acentos de LAB `#C6FF00` y de compatibilidad `#C5FA43` siguen en sus contextos respectivos.

Cálculo preliminar sRGB: lima 13,96:1, azul 5,41:1 y violeta 6,12:1 sobre `#131820`. El azul baja a 4,40:1 sobre `#222A35`, por debajo del objetivo de 4,5:1 para texto normal. Sobre blanco, lima y violeta resultan en 1,28:1 y 2,91:1. La variante clara requerirá contornos o tintas más oscuras. Verificar contrastes en los usos reales y conservar forma, texto o trazo distintivo para cada función.

## Isotipo, sistemas y panel

La matriz quedará definida por la referencia aprobada. En la Fase 01 se documentarán pivote, unidad de retícula, dimensiones, anchos de incisiones, separación al núcleo y espacios negativos. La reconstrucción se revisará por superposición sobre la referencia y en tamaños pequeños. La retícula y los valores de presets se derivarán de esa revisión.

| Identidad | Estructura prevista |
| --- | --- |
| PERSONAL | Cuatro módulos blancos, 0° global, simetría de 90° |
| LAB | Cuatro módulos violetas, 45° y apertura amplia |
| PRODUCT | Cuatro módulos azules, ensamblaje compacto |
| DATA | Dos módulos azules enfrentados en horizontal |
| RESEARCH | Cuatro módulos blancos, 45° y apertura intermedia |
| INFRA | Dos módulos blancos enfrentados en vertical y apertura amplia |
| UNIT | Una unidad a 45°, color configurable y núcleo opcional |

La gramática propia de superficie asigna cuadrado lima a sistema, triángulo violeta a operación y círculo azul a nodo. Una conexión continua azul y una retroalimentación discontinua violeta distinguen recorridos ortogonales. El módulo TRAMA aporta identidad en posiciones específicas. Las referencias textiles orientan repetición, reflexión, escalonamiento y simetría como operaciones geométricas. [Fuentes y alcance histórico](REFERENCES.md).

## Propuesta semántica para interfaces

Estos valores se reservan para texto, enlaces y controles. El isotipo y las figuras Post-SYNCO conservan los colores de identidad indicados arriba. Las relaciones calculadas corresponden a colores sólidos en sRGB.

| Rol | Tema claro sobre blanco / superficie #F2F2F2 | Tema oscuro sobre superficie #222A35 |
| --- | --- | --- |
| Enlace | Azul `#294D9F` · 7,91:1 / 7,06:1 | Azul `#88AAF7` · 6,30:1 |
| Operación | Violeta `#594087` · 8,37:1 / 7,48:1 | Violeta `#B39BEA` · 6,06:1 |
| Acento informativo | Verde `#385214` · 8,80:1 / 7,86:1 | Lima `#C7F36B` · 11,35:1 |

Un botón con fondo lima `#C7F36B` y texto `#131820` alcanza 13,96:1 entre texto y relleno. En claro, un borde oscuro separa ese relleno del fondo. Los estados conservarán etiquetas o formas además del color. Foco, estados y contraste sobre los componentes reales deberán comprobarse durante su implementación.
