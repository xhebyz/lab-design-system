import { addons } from 'storybook/manager-api'
import { labTheme } from './theme'

addons.setConfig({
  theme: labTheme,
  sidebar: { showRoots: true },
  layoutCustomisations: {
    showPanel: (state) => state.storyId === 'lab--portada' ? false : undefined,
  },
})
