import {
    tramaColors,
    tramaThemes,
} from '@seba-araos/tokens/trama'

export type ArcadeTheme = 'light' | 'dark'

export function getArcadeTheme(mode: ArcadeTheme) {
    const theme = tramaThemes[mode]

    return {
        background: theme.background,
        surface: theme.surface,
        foreground: theme.ink,

        core: tramaColors.core,
        accent: theme.accent,

        node: theme.link,
        operation: theme.operation,

        grid: mode === 'dark'
            ? '#F5F7FA0D'
            : '#1318200D',

        border: mode === 'dark'
            ? '#FFFFFF26'
            : '#13182026',

        overlay: mode === 'dark'
            ? '#131820E6'
            : '#FFFFFFE6',
    }
}

export type ArcadePalette =
    ReturnType<typeof getArcadeTheme>
