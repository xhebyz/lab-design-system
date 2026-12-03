import type { Meta, StoryObj } from '@storybook/react-vite'
import { getTramaPreset, renderCompositionSvg, tramaPresets } from '@seba-araos/brand/trama'
import type { TramaPreset } from '@seba-araos/brand/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { TramaIdentity, TramaSymbol } from '@seba-araos/ui/trama'
import { DownloadData } from '@seba-araos/ui'
import '@seba-araos/tokens/trama.css'
import '@seba-araos/ui/trama.css'
import './identities.css'

const descriptions: Record<TramaPreset, string> = {
  personal: 'Convergencia', lab: 'Experimentación', product: 'Construcción', data: 'Procesamiento',
  research: 'Exploración', infra: 'Interoperabilidad', unit: 'Unidad fundamental',
}
const sizes = [16, 24, 32, 48, 64, 128, 256]

function Gallery({ theme, monochrome = false }: { theme: TramaTheme; monochrome?: boolean }) {
  return (
    <section aria-label={theme === 'light' ? 'Tema claro' : 'Tema oscuro'} className="trama-gallery" data-trama-theme={theme}>
      <h1>Identidades estructurales</h1>
      <ul className="trama-gallery__list">
        {tramaPresets.map((preset) => (
          <li key={preset}>
            <TramaIdentity preset={preset} name={preset.toUpperCase()} subtitle={descriptions[preset]}
              theme={theme} monochrome={monochrome} frame="common" size={112} />
          </li>
        ))}
      </ul>
    </section>
  )
}

const meta = {
  title: 'TRAMA/Identities',
  component: TramaSymbol,
  tags: ['autodocs'],
  argTypes: {
    preset: { options: tramaPresets, control: 'select' },
    theme: { options: ['dark', 'light'], control: 'radio' },
    frame: { control: false },
    composition: { control: false },
    size: { control: { type: 'range', min: 16, max: 256, step: 1 } },
    rotation: { control: { type: 'range', min: -180, max: 180, step: 1 } },
    separation: { control: { type: 'range', min: -18, max: 72, step: 1 } },
  },
  parameters: {
    docs: { description: { component: 'Usa un preset o una composición propia. El tamaño es el del viewport cuadrado en píxeles CSS. Con label el símbolo tiene nombre accesible; sin label se presenta como decorativo.' } },
  },
} satisfies Meta<typeof TramaSymbol>

export default meta
type Story = StoryObj<typeof meta>

export const Oscuro: Story = { render: () => <Gallery theme="dark" /> }
export const Claro: Story = { render: () => <Gallery theme="light" /> }
export const Monocromatico: Story = { render: () => <Gallery theme="dark" monochrome /> }

export const Escalas: Story = {
  render: () => (
    <section className="trama-gallery" data-trama-theme="dark" aria-labelledby="trama-scales-title">
      <h1 id="trama-scales-title">Matriz de escalabilidad</h1>
      {tramaPresets.map((preset) => (
        <div className="trama-gallery__scale-row" key={preset}>
          <h2>{preset.toUpperCase()}</h2>
          <ul>
            {sizes.map((size) => (
              <li key={size}>
                <TramaSymbol preset={preset} size={size} />
                <span>{size} px</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  ),
}

export const Controles: Story = {
  args: { preset: 'product', size: 128, rotation: 45, separation: 12, theme: 'dark', label: 'TRAMA experimental' },
  render: ({ theme, ...args }) => (
    <section className="trama-gallery" data-trama-theme={theme} aria-label="Controles de identidad">
      <TramaSymbol {...args} theme={theme} />
    </section>
  ),
}

export const ComposicionPropia: Story = {
  render: () => {
    const base = getTramaPreset('data')
    const composition = { ...base, modules: [base.modules[0], { ...base.modules[1], reflectX: true, offset: 40 }] }
    const svg = renderCompositionSvg(composition, { padding: 12 })
    return (
      <section className="trama-gallery" data-trama-theme="dark" aria-label="Ejemplo de composición propia">
        <TramaIdentity composition={composition} name="Interconexión" subtitle="Separación asimétrica" size={128} />
        <DownloadData href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} fileName="trama-interconexion.svg"
          format="SVG" label="Descargar composición" />
      </section>
    )
  },
}
