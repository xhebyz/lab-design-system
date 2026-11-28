import type { Meta, StoryObj } from '@storybook/react-vite'
import { Methodology } from '@seba-araos/ui'

const meta = {
  title: 'Datos/Methodology',
  component: Methodology,
  tags: ['autodocs'],
  args: {
    title: 'Cómo se calcula la cobertura',
    summary: 'La unidad de análisis es la atención programada en el ejemplo ficticio.',
    children: <ol><li>Contar las atenciones completadas durante el corte.</li><li>Dividir por las programadas y multiplicar por 100.</li><li>Indicar si el denominador falta o es cero.</li></ol>,
  },
  parameters: {
    fictional: true,
    docs: { description: { component: 'Sección desplegable nativa para supuestos, pasos de cálculo y exclusiones.' } },
  },
} satisfies Meta<typeof Methodology>

export default meta
type Story = StoryObj<typeof meta>

export const Plegada: Story = {}
export const Abierta: Story = { args: { defaultOpen: true } }
