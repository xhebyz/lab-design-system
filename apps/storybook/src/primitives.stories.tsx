import type { Meta, StoryObj } from '@storybook/react-vite'
import { signature } from '@seba-araos/brand'
import { Badge, Button, Section } from '@seba-araos/ui'

const meta = { title: 'LAB UI/Primitivas' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Acciones: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <Button variant="primary">Primario</Button>
      <Button>Secundario</Button>
      <Button variant="ghost">Discreto</Button>
      <Button disabled>Deshabilitado</Button>
      <Button asChild><a href="#destino">Ir al destino</a></Button>
      <span id="destino">Destino</span>
    </div>
  ),
}

export const Etiquetas: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <Badge>Borrador</Badge>
      <Badge tone="positive">Validado</Badge>
      <Badge tone="warning">Requiere revisión</Badge>
    </div>
  ),
}

export const Seccion: Story = {
  render: () => (
    <Section headingAs="h2" title="Resumen" description="Estado de la revisión editorial.">
      <Badge tone="positive">Validado</Badge>
    </Section>
  ),
}

export const Firma: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontFamily: 'var(--lab-font-heading)' }}>
      <span className="lab-mark" aria-hidden="true"><span /><span /><span /><span /></span>
      <span>{signature}</span>
    </div>
  ),
}
