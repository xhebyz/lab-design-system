import type { Meta, StoryObj } from '@storybook/react-vite'
import { Formula } from '@seba-araos/ui'
import { coverageFormula } from '../fixtures'

const meta = {
  title: 'Datos/Formula',
  component: Formula,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Renderiza una fórmula LaTeX como HTML y MathML. Carga @seba-araos/ui/math.css para la composición visual.' } },
  },
} satisfies Meta<typeof Formula>

export default meta
type Story = StoryObj<typeof meta>

export const Cobertura: Story = {
  args: { label: 'Fórmula de cobertura', latex: coverageFormula, description: 'En Costa Norte, 960 de 1.200 atenciones equivalen al 80 %.' },
}
export const Compacta: Story = {
  args: { label: 'Cálculo para Costa Norte', latex: String.raw`960 / 1200 \times 100 = 80`, displayMode: false },
}
export const NoDisponible: Story = {
  args: { label: 'Fórmula de cobertura', latex: String.raw`\frac{`, fallback: 'Fórmula no disponible para este registro ficticio.' },
}
