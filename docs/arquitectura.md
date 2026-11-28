# Arquitectura de LAB UI v0.1.0

Esta guía describe la base de compatibilidad. Los componentes de datos y el Storybook editorial se documentan en la [guía de LAB UI v0.2.0](lab-ui-0.2.md).

## Paquetes y consumo

`brand` y `tokens` son independientes de React. `ui` declara React 18 y 19 como peer dependency, usa Radix Slot para composición y consume el contrato CSS de `tokens`. La demo y Storybook importan las entradas públicas del workspace, que resuelven a las mismas rutas del paquete generado. Ninguna entrada depende de los datos, el cálculo, el enrutamiento o la normativa de Sala Cuna.

```tsx
import { Badge, Button, Section } from '@seba-araos/ui'
import '@seba-araos/tokens/styles.css'
import '@seba-araos/ui/styles.css'
import '@seba-araos/brand/fonts.css'

export function Example() {
  return (
    <div data-brand="lab" data-theme="light" style={{
      background: 'var(--lab-background)',
      color: 'var(--lab-ink)',
      fontFamily: 'var(--lab-font-body)',
    }}>
      <Section title="Revisión" description="Resumen editorial">
        <Badge tone="positive">Validado</Badge>
        <Button variant="primary" onClick={() => window.print()}>Imprimir</Button>
        <Button asChild><a href="/archivo">Ver archivo</a></Button>
      </Section>
    </div>
  )
}
```

Los paquetes exportan JavaScript ESM y declaraciones `.d.ts`. Las hojas CSS se importan por separado y figuran como efectos secundarios para los empaquetadores. El CSS opcional de Fontsource carga localmente Space Grotesk Variable, Inter Variable y JetBrains Mono Variable a través del empaquetador. El adaptador `@seba-araos/tokens/tailwind.css` agrega alias `lab-*` con `@theme inline` cuando se usa Tailwind v4. La hoja estándar y los componentes funcionan sin Tailwind.

## Identidad y tokens

`[data-brand="lab"]` activa las primitivas y el tema claro predeterminado. Define `data-theme="dark"` o `data-theme="compat"` en el mismo elemento para seleccionar otro tema. Los roles incluyen fondo, superficie, tinta, acento, texto sobre acento, borde de control y foco. El consumidor aplica estos roles a su contenedor. Claro usa #FFFFFF, oscuro usa #101010 y ambos comparten el acento #C6FF00. Compatibilidad conserva #C5FA43 y los neutros oscuros de Sala Cuna, con un borde de control ajustado al contraste de LAB UI. El foco y el símbolo usan carbón sobre superficies claras.

El maestro LAB sigue pendiente de entrega. `@seba-araos/brand/lab-mark.svg` es una reconstrucción de la cuadrícula auditada en `components/styles/index.css`. Conserva 30 × 30 px, separación de 3 px, diagonal rellena y giro de −9°. La variante CSS usa cuatro `span` dentro de `.lab-mark`, con `aria-hidden="true"` cuando el símbolo acompaña a la firma visible. La firma se exporta como `signature`.

SHA-256 de `packages/brand/lab-mark.svg` en v0.1.0: `632be6950dd44bf6abb5d734853d5f922f118cbf996918845de3b9e380e6db21`.

El favicon y la imagen social se ofrecen bajo `@seba-araos/brand/sala-cuna/`. La extracción original permanece en sus rutas históricas. Las pruebas cotejan ambos recursos con los SHA-256 del inventario.

## Semántica e integración

- `Button` usa un botón nativo de tipo `button` por defecto. Para enviar formularios, pasa `type="submit"`. Con `asChild`, entrega un único enlace que acepte las propiedades y la referencia de Slot. El enlace conserva su navegación y su activación por Enter. El estado `disabled` corresponde a la variante nativa.
- `Badge` presenta texto visible. Usa un nombre que comunique el estado junto con su tono.
- `Section` crea una región nombrada por su encabezado. Usa `headingAs` para seguir la jerarquía de la página y proporciona `id` si necesitas un destino de navegación.
- El cambio y la persistencia de tema pertenecen al consumidor. La demo mantiene la selección durante la sesión de la página.

## Verificación y límites

Las pruebas unitarias cubren procedencia, roles CSS/JSON y contratos de renderizado. Playwright prueba con axe el contraste y la semántica en los tres temas de la demo, además de foco, teclado y adaptación a 320 px. La ejecución automatizada usa Chromium y React 19. Quedan pendientes la comprobación manual con tecnologías de asistencia, el zoom real y una matriz de navegadores y versiones de React.

La entrega cubre las primitivas del plan. Navegación, diálogos, formularios, gráficos, fórmulas y patrones cívicos quedan para etapas posteriores. La extracción conserva los recursos de Sala Cuna pero no incluye una aplicación completa del simulador. La licencia de distribución y la incorporación del maestro siguen pendientes antes de publicar en npm.
