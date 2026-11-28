import type { Meta, StoryObj } from '@storybook/react-vite'
import { Metric } from '@seba-araos/ui'

const meta = {
  title: 'Datos/Metric',
  component: Metric,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Destaca un valor con la unidad y el contexto necesarios para interpretarlo.' } },
  },
} satisfies Meta<typeof Metric>

export default meta
type Story = StoryObj<typeof meta>

export const Conteo: Story = {
  args: { label: 'Atenciones completadas', value: '3.120', context: 'Tres territorios ficticios · junio de 2026' },
}
export const Tasa: Story = {
  args: { label: 'Cobertura en Costa Norte', value: '80', unit: '%', context: '960 de 1.200 atenciones programadas' },
}
export const SinDato: Story = {
  args: { label: 'Cobertura en Cordillera Este', value: 'Sin dato', context: 'El territorio no presentó registros para el corte.' },
}
