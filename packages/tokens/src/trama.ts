export const tramaColors = {
  background: '#131820',
  surface: '#222A35',
  foreground: '#F5F7FA',
  core: '#C7F36B',
  node: '#658BE5',
  operation: '#A18BDA',
} as const

export const tramaThemes = {
  dark: {
    background: tramaColors.background,
    surface: tramaColors.surface,
    ink: tramaColors.foreground,
    link: '#88AAF7',
    operation: '#B39BEA',
    accent: tramaColors.core,
    focus: tramaColors.core,
    onAccent: tramaColors.background,
  },
  light: {
    background: '#FFFFFF',
    surface: '#F2F2F2',
    ink: tramaColors.background,
    link: '#294D9F',
    operation: '#594087',
    accent: '#385214',
    focus: '#294D9F',
    onAccent: '#FFFFFF',
  },
} as const

export type TramaTheme = keyof typeof tramaThemes
