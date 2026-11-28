import type { Meta, StoryObj } from '@storybook/react-vite'
import { DataTable } from '@seba-araos/ui'
import { columns, territories } from '../fixtures'
import type { Territory } from '../fixtures'

const meta = {
  title: 'Datos/DataTable',
  component: DataTable<Territory>,
  tags: ['autodocs'],
  args: { caption: 'Atención primaria por territorio ficticio', columns, rowKey: (row) => row.id },
  parameters: {
    fictional: true,
    docs: { description: { component: 'Tabla semántica de filas tipadas, encabezados y celdas numéricas. En pantallas estrechas, el desplazamiento queda dentro de la región de la tabla.' } },
  },
} satisfies Meta<typeof DataTable<Territory>>

export default meta
type Story = StoryObj<typeof meta>

export const Cobertura: Story = { args: { rows: territories } }
export const SinRegistros: Story = { args: { rows: [], emptyMessage: 'No hay registros para el territorio seleccionado.' } }
