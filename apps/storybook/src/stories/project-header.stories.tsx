import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProjectHeader } from '@seba-araos/ui'

const meta = {
  title: 'Proyectos/ProjectHeader',
  component: ProjectHeader,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Apertura editorial con título, descripción y navegación opcional del proyecto.' } },
  },
} satisfies Meta<typeof ProjectHeader>

export default meta
type Story = StoryObj<typeof meta>

export const ConNavegacion: Story = {
  args: {
    title: 'Observatorio de atención primaria',
    eyebrow: 'Salud territorial · proyecto ficticio',
    description: 'Una vista de ejemplo sobre el acceso a la atención sanitaria.',
    links: [{ href: '#resumen', label: 'Resumen', current: true }, { href: '#fuentes', label: 'Fuentes' }],
  },
  render: (args) => <><ProjectHeader {...args} /><main><p id="resumen">Resumen del proyecto ficticio.</p><p id="fuentes">Fuentes de ejemplo.</p></main></>,
}
export const Compacto: Story = { args: { title: 'Cobertura sanitaria en Sierra Sur', headingAs: 'h2' } }
