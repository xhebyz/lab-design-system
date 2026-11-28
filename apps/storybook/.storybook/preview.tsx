import type { Preview } from '@storybook/react-vite'
import { labTheme } from './theme'
import { exampleNotice } from '../src/fixtures'
import '@seba-araos/brand/fonts.css'
import '@seba-araos/brand/styles.css'
import '@seba-araos/tokens/styles.css'
import '@seba-araos/ui/styles.css'
import '@seba-araos/ui/math.css'
import '../src/editorial.css'

document.documentElement.lang = 'es'

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Tema LAB',
      toolbar: {
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Claro' },
          { value: 'dark', title: 'Oscuro' },
          { value: 'compat', title: 'Compatibilidad' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    docs: { theme: labTheme },
    options: { storySort: { order: ['LAB', 'Datos', 'Proyectos', 'LAB UI'] } },
  },
  decorators: [
    (Story, { globals, parameters }) => (
      <div data-brand="lab" data-theme={globals.theme} className="lab-preview">
        <div className={parameters.editorial ? 'editorial-preview' : 'lab-specimen'}>
          {parameters.fictional && <p className="fixture-note">{exampleNotice}</p>}
          <Story />
        </div>
      </div>
    ),
  ],
}

export default preview
