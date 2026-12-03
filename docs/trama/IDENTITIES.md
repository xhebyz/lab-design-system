# Identidades estructurales

La sección **TRAMA / Identities** de Storybook ofrece las galerías Claro, Oscuro y Monocromático, una matriz de 16 a 256 px, un ejemplo con controles y una composición descargable. La monocromática usa una tinta compartida y un marco común para comparar solo la estructura.

## Parámetros de los presets

Los ángulos parten del módulo norte y giran en sentido horario. La separación es un desplazamiento por módulo en su eje local. Un valor positivo se aleja del núcleo. Todos los núcleos visibles usan 72 × 72 unidades y `#C7F36B` en color, salvo una configuración explícita.

| Preset | Ángulos de los módulos | Giro global | Separación | Color de identidad | Mínimo recomendado |
| --- | --- | ---: | ---: | --- | ---: |
| PERSONAL | 0°, 90°, 180°, 270° | 0° | 0 | Blanco TRAMA | 48 px |
| LAB | 0°, 90°, 180°, 270° | 45° | +56 | Violeta | 64 px |
| PRODUCT | 0°, 90°, 180°, 270° | 0° | −18 | Azul | 128 px |
| DATA | 90°, 270° | 0° | 0 | Azul | 48 px |
| RESEARCH | 0°, 90°, 180°, 270° | 45° | +24 | Blanco TRAMA | 48 px |
| INFRA | 0°, 180° | 0° | +48 | Blanco TRAMA | 48 px |
| UNIT | 0° | 45° | 0 | Blanco TRAMA configurable | 24 px |

UNIT se muestra sin núcleo por defecto. Los tamaños son recomendaciones iniciales para el marco ajustado y pantalla de densidad normal. PRODUCT es el caso más sensible: su espacio axial de 9 unidades ocupa alrededor de 0,9 píxeles a 64 px. En un marco compartido o con mayor margen puede ser necesario aumentar el tamaño. La geometría canónica sigue siendo la misma en todos los tamaños.

## Entradas públicas

| Subruta | Contenido |
| --- | --- |
| `@seba-araos/brand/trama` | Presets, creación y transformación de composiciones; polígonos, límites, marco y SVG; validación, lectura y escritura JSON. |
| `@seba-araos/tokens/trama` | `tramaColors` para identidad y `tramaThemes` para roles de interfaz. |
| `@seba-araos/tokens/trama.css` | Roles CSS activados con `data-trama-theme="light"` o `"dark"`. |
| `@seba-araos/ui/trama` | `TramaSymbol`, `TramaIdentity` y sus tipos. |
| `@seba-araos/ui/trama.css` | Estilos opcionales del conjunto símbolo y firma. |

`getTramaPreset` devuelve datos independientes. `createTramaComposition` valida una composición explícita. `transformTramaComposition` produce otra composición; aplica `rotation` y `separation` como valores absolutos. Para traslación, escalamiento, reflexión o giro individual, modifica las props de cada módulo y valida de nuevo. Los ajustes libres pueden provocar contactos, por lo que el consumidor debe revisar sus propias configuraciones. Las pruebas geométricas comprueban ausencia de intersecciones en los siete presets.

`renderCompositionSvg` emite polígonos con colores explícitos, fondo transparente y sin IDs ni dependencias externas. El marco `fit` ajusta los límites y admite margen; `canonical` fija 720 × 720 y `common` fija 800 × 800 para comparación. Los marcos fijos rechazan una composición que no cabe. El esquema JSON es `1`; `importComposition` valida la entrada y rechaza versiones desconocidas.

En claro, las piezas blancas usan tinta oscura y las piezas azules o violetas usan sus tintas semánticas para fondo claro. El núcleo en color conserva el lima de identidad. Reserva el lima de relleno para la marca o para controles con tinta y borde adecuados. Con `monochrome`, todos los módulos y el núcleo usan una tinta común salvo configuración explícita del núcleo. La paleta de identidad de PERSONAL en su uso canónico se conserva en tema oscuro.

### React

```tsx
import '@seba-araos/tokens/trama.css'
import '@seba-araos/ui/trama.css'
import { TramaIdentity, TramaSymbol } from '@seba-araos/ui/trama'

export function Cabecera() {
  return (
    <header data-trama-theme="dark" style={{ background: 'var(--trama-background)' }}>
      <TramaIdentity preset="personal" theme="dark" name="seba.araos" subtitle="TRAMA" size={64} />
      <TramaSymbol preset="product" theme="dark" rotation={45} separation={12}
        label="Identidad de producto" size={128} />
    </header>
  )
}
```

Pasa `preset` o `composition`. Las props también admiten `theme`, `monochrome`, `color`, `core`, `rotation`, `separation`, `frame` y `size`. Un `TramaSymbol` con `label` tiene nombre accesible; sin etiqueta es decorativo. En `TramaIdentity` el nombre visible aporta la información y el SVG es decorativo. Si tu aplicación cambia de tema, pasa el mismo valor al componente y a su superficie.

### SVG autónomo, sin React

```js
import { writeFileSync } from 'node:fs'
import { getTramaPreset, renderCompositionSvg } from '@seba-araos/brand/trama'

const personal = getTramaPreset('personal')
writeFileSync('trama-personal.svg', renderCompositionSvg(personal, { frame: 'canonical' }))
```

Para una variante clara o monocromática, pasa `{ theme: 'light' }` o `{ monochrome: true }` como segundo argumento de `getTramaPreset`.

## Consumo local antes de publicar

En LAB ejecuta `pnpm build:packages` y después `pnpm -r --filter './packages/*' pack --pack-destination /ruta/temporal`. En el checkout del consumidor, usa las rutas a los tres tarballs con `pnpm add`. Para resolver dependencias internas aún inéditas, añade overrides de pnpm para `@seba-araos/tokens` y `@seba-araos/brand` apuntando a sus tarballs locales. Verifica el lockfile del consumidor antes de compartir cambios. Para sebastianaraos.dev se propone validar el símbolo PERSONAL en una rama del sitio con esta estrategia y revisar SSR, color sobre sus fondos reales y tamaños de cabecera.

Las entradas ESM de TRAMA son independientes de las entradas raíz y el CSS se carga explícitamente. Una medición local con esbuild minificado, formato ESM y React externo dio **2.258 bytes gzip** para un punto de entrada con presets y exportación SVG, y **2.551 bytes gzip** para uno con ambos componentes React. Las hojas CSS sumaron **500 bytes gzip**. La historia completa de Storybook, con galería y ejemplos, pesó **4,40 kB gzip**. Estas cifras describen puntos de entrada separados y dependen del empaquetador; no se suman automáticamente al bundle de los consumidores existentes.
