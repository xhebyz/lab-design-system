import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChartContainer, DataTable } from '@seba-araos/ui'
import { CoverageBars } from '../coverage-bars'
import { columns, territories } from '../fixtures'

const meta = {
  title: 'Datos/ChartContainer',
  component: ChartContainer,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Acompaña una visualización con un resumen legible, una alternativa de datos desplegable y una fuente opcional.' } },
  },
} satisfies Meta<typeof ChartContainer>

export default meta
type Story = StoryObj<typeof meta>

export const Barras: Story = {
  args: {
    title: 'Cobertura por territorio ficticio',
    summary: 'Costa Norte alcanza 80 %, Valle Central 72 % y Sierra Sur 60 %.',
    children: <CoverageBars rows={territories} />,
    data: <DataTable caption="Datos de la visualización ficticia" columns={columns} rows={territories} rowKey={(row) => row.id} />,
    source: 'Fuente: conjunto sanitario de demostración LAB.',
  },
}
export const SinSerie: Story = {
  args: {
    title: 'Cobertura en Cordillera Este',
    summary: 'No hay observaciones para el período seleccionado.',
    children: 'Sin serie',
    data: <p>El territorio ficticio no presentó registros.</p>,
  },
}
