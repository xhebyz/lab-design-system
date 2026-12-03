import type { Meta, StoryObj } from '@storybook/react-vite'
import { tramaPatternPresets } from '@seba-araos/brand/trama'
import type { TramaPatternPreset } from '@seba-araos/brand/trama'
import { tramaColors, tramaThemes } from '@seba-araos/tokens/trama'
import { TramaIdentity, TramaPattern } from '@seba-araos/ui/trama'
import '@seba-araos/tokens/trama.css'
import '@seba-araos/ui/trama.css'
import './identities.css'
import './design.css'
import { Studio } from './studio'

const meta = { title: 'TRAMA/Design' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const explanations: Record<TramaPatternPreset, string> = {
  linear: 'Repetición axial',
  alternate: 'Giro alternado',
  diagonal: 'Giro de 45° y progresión diagonal',
  interlock: 'Giro y reflexión en filas escalonadas',
  offset: 'Desfase entre filas y columnas',
  radial: 'Piezas en un anillo',
  identity: 'Repetición de la matriz completa',
}

export const Patrones: Story = {
  render: () => (
    <section className="trama-gallery" data-trama-theme="dark" aria-labelledby="trama-patterns-title">
      <h1 id="trama-patterns-title">Colección de patrones</h1>
      <div className="trama-design__samples">
        {tramaPatternPresets.map((preset) => (
          <figure key={preset} className="trama-design__sample">
            <figcaption><strong>{preset.toUpperCase()}</strong> <span>{explanations[preset]}</span></figcaption>
            <div data-trama-theme="dark" className="trama-design__swatch">
              <TramaPattern preset={preset} colors={[tramaColors.node, tramaColors.operation]} />
            </div>
            <div data-trama-theme="light" className="trama-design__swatch">
              <TramaPattern preset={preset} theme="light" monochrome />
            </div>
          </figure>
        ))}
      </div>
    </section>
  ),
}

export const Constructor: Story = { name: 'TRAMA Studio', render: () => <Studio /> }

const applications = [
  { label: 'Portada editorial', heading: 'Leer la estructura', preset: 'offset', layout: 'cover' },
  { label: 'Portada de proyecto', heading: 'Infraestructura abierta', preset: 'identity', layout: 'project' },
  { label: 'Encabezado de documentación', heading: 'Guía de integración', preset: 'linear', layout: 'heading' },
  { label: 'Banda textil', heading: 'Banda de repetición alterna', preset: 'interlock', layout: 'band' },
  { label: 'Separador', heading: 'Entre secciones', preset: 'alternate', layout: 'divider' },
  { label: 'Fondo modular', heading: 'Sistema modular', preset: 'diagonal', layout: 'surface' },
  { label: 'Currículum profesional', heading: 'Diseño de sistemas', preset: 'linear', layout: 'resume' },
  { label: 'Composición para redes', heading: 'Identidad y convergencia', preset: 'radial', layout: 'social' },
] as const

export const Aplicaciones: Story = {
  render: () => (
    <section className="trama-gallery" data-trama-theme="dark" aria-labelledby="trama-editorial-title">
      <h1 id="trama-editorial-title">Aplicaciones gráficas</h1>
      <div className="trama-design__applications">
        {applications.map(({ label, heading, preset, layout }) => {
          const theme = layout === 'resume' || layout === 'heading' ? 'light' : 'dark'
          const band = layout === 'band' || layout === 'divider' || layout === 'heading' || layout === 'resume'
          return (
            <article key={layout} className="trama-design__application" data-layout={layout} data-trama-theme={theme}>
              <p>{label}</p>
              <h2>{heading}</h2>
              {layout === 'resume' && <TramaIdentity theme="light" preset="unit" name="TRAMA" subtitle="Perfil profesional" size={32} />}
              <TramaPattern preset={preset} theme={theme} {...(band ? { rows: 1, columns: 10 } : {})}
                colors={theme === 'light' ? [tramaThemes.light.link, tramaThemes.light.operation] : [tramaColors.node, tramaColors.core]} />
            </article>
          )
        })}
      </div>
    </section>
  ),
}
