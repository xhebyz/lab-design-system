import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Metric, TerritorySelector } from '@seba-araos/ui'
import type { TerritorySelectorProps } from '@seba-araos/ui'
import { territories, territoryGroups } from '../fixtures'

function InteractiveSelector(props: TerritorySelectorProps) {
  const [selected, setSelected] = useState('')
  const row = territories.find((territory) => territory.id === selected)

  return (
    <div className="fixture-stack">
      <TerritorySelector {...props} value={selected} onChange={(event) => setSelected(event.target.value)} />
      <div role="status">
        {row ? <Metric label={`Cobertura en ${row.name}`} value={row.coverage} unit="%" /> : 'Selecciona un territorio ficticio.'}
      </div>
    </div>
  )
}

const meta = {
  title: 'Datos/TerritorySelector',
  component: TerritorySelector,
  tags: ['autodocs'],
  args: { label: 'Territorio ficticio', groups: territoryGroups },
  parameters: {
    fictional: true,
    docs: { description: { component: 'Selector nativo con grupos y descripción. El consumidor suministra los territorios y controla el valor si necesita filtrar datos.' } },
  },
} satisfies Meta<typeof TerritorySelector>

export default meta
type Story = StoryObj<typeof meta>

export const Filtrar: Story = {
  args: { placeholder: 'Selecciona un territorio', hint: 'Elige una zona para consultar su cobertura ficticia.' },
  render: (args) => <InteractiveSelector {...args} />,
}
export const Deshabilitado: Story = {
  args: { disabled: true, defaultValue: 'costa', hint: 'El corte de demostración está cerrado.' },
}
