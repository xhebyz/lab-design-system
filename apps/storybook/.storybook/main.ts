import { createRequire } from 'node:module'
import type { StorybookConfig } from '@storybook/react-vite'

const require = createRequire(import.meta.url)
const requireBrand = createRequire(require.resolve('@seba-araos/brand/styles.css'))
const fonts = ['inter', 'space-grotesk', 'jetbrains-mono']

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  staticDirs: [
    { from: require.resolve('@seba-araos/brand/lab-mark.svg'), to: '/lab-assets/lab-mark.svg' },
    ...fonts.map((font) => ({
      from: requireBrand.resolve(`@fontsource-variable/${font}/files/${font}-latin-wght-normal.woff2`),
      to: `/lab-assets/${font}.woff2`,
    })),
  ],
  core: { disableTelemetry: true },
}

export default config
