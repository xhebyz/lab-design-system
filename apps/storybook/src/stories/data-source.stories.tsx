import type { Meta, StoryObj } from '@storybook/react-vite'
import { DataSource } from '@seba-araos/ui'

const meta = {
  title: 'Datos/DataSource',
  component: DataSource,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Identifica la procedencia, el responsable y las condiciones de reutilización de los datos.' } },
  },
} satisfies Meta<typeof DataSource>

export default meta
type Story = StoryObj<typeof meta>

export const ConReferencia: Story = {
  args: {
    title: 'Registro de atención primaria de Costa Norte',
    publisher: 'Unidad sanitaria ficticia de Costa Norte',
    href: '#registro',
    license: 'CC BY 4.0 · ejemplo de metadato',
    description: 'Atenciones programadas y completadas durante junio de 2026.',
  },
  render: (args) => <><DataSource {...args} /><p id="registro">Ficha ficticia de procedencia para la demostración.</p></>,
}
export const SinEnlace: Story = {
  args: {
    title: 'Acta sanitaria compuesta para el ejemplo',
    publisher: 'Observatorio territorial ficticio',
    description: 'Registro de demostración sin catálogo público.',
  },
}
