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

## Patrones generativos

La historia **TRAMA / Design / Patrones** compara en color y en monocromo siete reglas. LINEAR repite sobre un eje; ALTERNATE cambia el giro en damero; DIAGONAL gira 45° y desfasa filas; INTERLOCK contrasta módulos reflejados y girados sobre filas escalonadas; OFFSET desfasa ambos ejes; RADIAL repite en anillos; IDENTITY repite la matriz completa. Las operaciones toman como fuente una composición de TRAMA. Los diseños son propios y se apoyan en principios de repetición, simetría y espacio negativo.

```tsx
import { TramaPattern } from '@seba-araos/ui/trama'

<TramaPattern preset="alternate" columns={12} rows={4} spacing={8}
  theme="dark" label="Patrón de módulos alternados" />
```

`TramaPattern` acepta un preset de patrón con `composition` opcional como unidad o un `pattern` ya construido. Admite parámetros de la retícula y apariencia, núcleo opcional, `size` como ancho en píxeles y `label` como nombre accesible. Sin nombre, el SVG es decorativo. El dibujo conserva su relación de aspecto y puede ocupar el ancho del contenedor.

```js
import { writeFileSync } from 'node:fs'
import { createTramaPattern, getTramaPreset, renderPatternSvg, serializePattern } from '@seba-araos/brand/trama'

const pattern = createTramaPattern('offset', { rows: 3, columns: 4, spacing: 12 }, getTramaPreset('infra'))
writeFileSync('patron.svg', renderPatternSvg(pattern))
writeFileSync('patron.json', serializePattern(pattern))
```

`importPattern` recupera la composición de patrón con esquema `1`; `importTramaDesign` acepta además el JSON de una identidad. `patternShapes` entrega los polígonos y `styleTramaPattern` aplica tema, monocromo, color y núcleo. `renderPatternSvg` ajusta el marco, conserva transparencias y usa colores explícitos. La repetición explícita permite exportar en el mismo formato retículas sesgadas, anillos y alternancias, con compatibilidad directa en editores SVG. Un elemento SVG `pattern` convendría para mosaicos indefinidos; su optimización queda fuera de este catálogo acotado.

El límite es de 32 filas y 32 columnas, con un máximo de 256 unidades y 2.048 polígonos. JSON importado: 64.000 caracteres; el selector de archivos de Studio limita además a 64.000 bytes. El espaciado se aplica a la envolvente de la unidad, con círculos circunscritos en disposición radial. Los desfases son fracciones de un paso, actúan en la retícula y se ignoran en anillos. La alternancia cromática afecta a módulos, dejando los núcleos en su color explícito salvo que se active monocromo.

## Studio y aplicaciones

**TRAMA / Design / TRAMA Studio** edita identidad o patrón. El modo Identity controla cantidad y módulo activo, giro global o individual, separación, escala, reflexión, color y núcleo. Pattern selecciona la unidad, anillos o retícula, dimensiones, giros, reflexión, desfases, colores y núcleo. En ambos modos se puede cambiar el fondo, mostrar la retícula, aplicar monocromo y restablecer. Las composiciones personalizadas pueden reutilizarse como unidades.

La descarga SVG guarda la apariencia mostrada y puede exportar la unidad por separado. JSON conserva los parámetros geométricos y los colores del modelo. Tema, retícula y monocromo de vista previa pertenecen a la sesión. El constructor importa JSON pegado o desde archivo; la copia de React incluye la apariencia seleccionada. Cuando el navegador bloquea el portapapeles del marco, Studio deja el texto disponible en un campo seleccionable.

Ensamblar, Separar y Converger desplazan los módulos durante 300 ms. Los cambios de parámetros interpolables y presets reutilizan las mismas transformaciones con animación finita; la reflexión y el color cambian de forma discreta. El patrón actualizado tiene una transición breve. Con `prefers-reduced-motion`, la identidad y el patrón pasan directamente al estado final. El SVG exportado representa ese estado, sin animación.

**TRAMA / Design / Aplicaciones** reúne portadas, documentación, banda, separador, fondo modular, currículum y redes en una sola galería. En la revisión se usaron Chrome, axe, teclado, descarga efectiva y SSR. La evaluación manual con lector de pantalla y un perfil de rendimiento en dispositivos lentos quedan pendientes.

Medición local con esbuild minificado y React externo: la entrada del motor de patrones y exportación pesa **3.373 bytes gzip**; una entrada que exporta solo `TramaPattern` pesa **3.485 bytes gzip**. La historia de Design de Storybook pesa **5,51 kB gzip** de JavaScript y **1,23 kB gzip** de CSS en sus archivos específicos, con la infraestructura compartida del catálogo aparte. El SVG crece linealmente con el número de figuras y los límites acotan el trabajo.
