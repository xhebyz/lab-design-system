import type { Preview } from '@storybook/react-vite'
import '@seba-araos/brand/fonts.css'
import '@seba-araos/brand/styles.css'
import '@seba-araos/tokens/styles.css'
import '@seba-araos/ui/styles.css'

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Tema LAB',
      toolbar: { icon: 'contrast', items: ['light', 'dark', 'compat'] },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: { layout: 'fullscreen', a11y: { test: 'error' } },
  decorators: [
    (Story, { globals }) => (
      <div data-brand="lab" data-theme={globals.theme} lang="es" style={{
        boxSizing: 'border-box',
        minHeight: '100vh',
        padding: '2rem',
        background: 'var(--lab-background)',
        color: 'var(--lab-ink)',
        fontFamily: 'var(--lab-font-body)',
      }}>
        <Story />
      </div>
    ),
  ],
}

export default preview
