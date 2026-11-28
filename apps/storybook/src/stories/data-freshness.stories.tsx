import type { Meta, StoryObj } from '@storybook/react-vite'
import { DataFreshness } from '@seba-araos/ui'

const meta = {
  title: 'Datos/DataFreshness',
  component: DataFreshness,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Comunica vigencia y fecha de corte. El consumidor define el estado de acuerdo con su política editorial.' } },
  },
} satisfies Meta<typeof DataFreshness>

export default meta
type Story = StoryObj<typeof meta>

export const Actualizado: Story = {
  args: { status: 'current', updated: { dateTime: '2026-06-30', label: '30 de junio de 2026' }, note: 'Corte mensual del ejemplo' },
}
export const Rezagado: Story = {
  args: { status: 'stale', updated: { dateTime: '2026-03-31', label: '31 de marzo de 2026' }, note: 'Faltan los tres cortes siguientes.' },
}
export const Desconocido: Story = {
  args: { status: 'unknown', note: 'El ejemplo no consigna fecha de corte.' },
}
