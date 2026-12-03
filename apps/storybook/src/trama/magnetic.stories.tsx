import { useState } from 'react'
import type { Meta } from '@storybook/react-vite'
import { TramaMagneticSurface } from '@seba-araos/ui/trama'
import type { MagneticNode, MagneticSelection } from '@seba-araos/brand/trama'
import '@seba-araos/tokens/trama.css'
import '@seba-araos/ui/trama.css'
import { benchmarkBoard, operations, personalInfrastructure, softwareArchitecture } from './magnetic-fixtures'

const meta = { title: 'TRAMA/Magnetic', parameters: { docs: { description: { component: 'Una gramática contemporánea de TRAMA para explorar, desplazar y conectar elementos de infraestructura.' } } } } satisfies Meta
export default meta

function PersonalDemo() {
  const [composition, setComposition] = useState(personalInfrastructure)
  const [selection, setSelection] = useState<MagneticSelection>({ kind: 'node', id: 'personal' })
  const [destination, setDestination] = useState<MagneticNode>()
  return (
    <TramaMagneticSurface composition={composition} onChange={setComposition} mode="presentation"
      label="Personal Infrastructure" selection={selection} onSelectionChange={setSelection}
      onNodeActivate={setDestination} smallScreen="text"
      renderContext={() => destination && <p role="status" aria-label="Navegación de ejemplo">Destino de demostración: <strong>{destination.label}</strong></p>} />
  )
}

export const PersonalInfrastructure = { render: () => <PersonalDemo /> }

export const SoftwareArchitecture = {
  render: () => <TramaMagneticSurface defaultComposition={softwareArchitecture} label="Software Architecture"
    theme="light" labels readOnly smallScreen="scroll" defaultSelection={{ kind: 'edge', id: 'procesamiento-db' }} />,
}

export const Operations = {
  render: () => <TramaMagneticSurface defaultComposition={operations} label="Operations"
    defaultSelection={{ kind: 'node', id: 'sistema' }} />,
}

export const Editor = {
  render: () => <TramaMagneticSurface defaultComposition={operations} label="Editor Magnetic" mode="editor"
    storageKey="storybook:trama:magnetic:editor:v1" defaultSelection={{ kind: 'node', id: 'sistema' }} />,
}

export const Rendimiento = {
  args: { count: 10 },
  argTypes: { count: { control: 'select', options: [10, 50, 150] } },
  render: ({ count }: { count: number }) => <TramaMagneticSurface key={count} defaultComposition={benchmarkBoard(count)} label="Medición de superficie" />,
}
