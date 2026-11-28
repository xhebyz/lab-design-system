export const themes = ['light', 'dark', 'compat'] as const
export type LabTheme = (typeof themes)[number]
