import type { Meta, StoryObj } from '@storybook/react-vite'
import { MetricComparison } from '@seba-araos/ui'

const meta = {
  title: 'Datos/MetricComparison',
  component: MetricComparison,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Compara dos medidas equivalentes. Entrega el cambio y su dirección desde el conjunto de datos.' } },
  },
} satisfies Meta<typeof MetricComparison>

export default meta
type Story = StoryObj<typeof meta>

export const Aumento: Story = {
  args: {
    label: 'Cobertura de Costa Norte',
    baseline: { label: 'Mayo', value: '74 %' },
    current: { label: 'Junio', value: '80 %' },
    change: '+6 puntos porcentuales',
    direction: 'increase',
  },
}
export const Descenso: Story = {
  args: {
    label: 'Cobertura de Sierra Sur',
    baseline: { label: 'Mayo', value: '64 %' },
    current: { label: 'Junio', value: '60 %' },
    change: '−4 puntos porcentuales',
    direction: 'decrease',
  },
}
export const Estable: Story = {
  args: {
    label: 'Cobertura de Valle Central',
    baseline: { label: 'Mayo', value: '72 %' },
    current: { label: 'Junio', value: '72 %' },
    change: '0 puntos porcentuales',
    direction: 'stable',
  },
}
