import type { Meta, StoryObj } from '@storybook/react-vite'
import { DownloadData } from '@seba-araos/ui'
import { exportsExample } from '../fixtures'

const meta = {
  title: 'Datos/DownloadData',
  component: DownloadData,
  tags: ['autodocs'],
  parameters: {
    fictional: true,
    docs: { description: { component: 'Enlace de descarga con título, formato y tamaño opcional. El archivo lo prepara el consumidor.' } },
  },
} satisfies Meta<typeof DownloadData>

export default meta
type Story = StoryObj<typeof meta>

export const Csv: Story = { args: exportsExample.csv }
export const Json: Story = { args: exportsExample.json }
