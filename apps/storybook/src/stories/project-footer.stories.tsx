import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProjectFooter } from '@seba-araos/ui'

const meta = {
  title: 'Proyectos/ProjectFooter',
  component: ProjectFooter,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Cierre editorial con autoría, enlaces de recursos y licencia opcional.' } },
  },
} satisfies Meta<typeof ProjectFooter>

export default meta
type Story = StoryObj<typeof meta>

export const ConRecursos: Story = {
  args: {
    title: 'Observatorio de atención primaria',
    description: 'Proyecto de demostración de seba.araos / LAB.',
    links: [{ href: '#creditos', label: 'Créditos' }],
    license: 'CC BY 4.0 · ejemplo de metadato',
  },
  render: (args) => <><main id="creditos">Créditos del caso ficticio de salud territorial.</main><ProjectFooter {...args} /></>,
}
export const Minimo: Story = { args: { title: 'Observatorio de atención primaria' } }
