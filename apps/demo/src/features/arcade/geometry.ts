
import {
    getTramaPreset,
    compositionShapes,
    compositionBounds,
} from '@seba-araos/brand/trama'

import type {
    TramaPreset,
    TramaAdjustments,
} from '@seba-araos/brand/trama'

import { getArcadeTheme } from './theme'
import type { ArcadeTheme } from './theme'

export function createGeometry(
    preset: TramaPreset,
    adjustments: TramaAdjustments = {},
) {
    const composition = getTramaPreset(
        preset,
        adjustments,
    )

    return {
        shapes: compositionShapes(composition),
        bounds: compositionBounds(composition),
    }
}

export type ArcadeGeometry =
    ReturnType<typeof createGeometry>

export function createGeometries(mode: ArcadeTheme) {
    const palette = getArcadeTheme(mode)

    const base: TramaAdjustments = {
        monochrome: true,
        color: palette.foreground,
        core: {
            color: palette.core,
        },
    }

    return {
        player: createGeometry('personal', {
            ...base,
        }),

        unit: createGeometry('unit', {
            ...base,
            rotation: 180,
        }),

        data: createGeometry('data', {
            ...base,
        }),

        product: createGeometry('product', {
            ...base,
        }),

        research: createGeometry('research', {
            ...base,
            separation: 32,
        }),

        infra: createGeometry('infra', {
            ...base,
            color: palette.node,
        }),

        boss: createGeometry('lab', {
            ...base,
            color: palette.operation,
        }),
    }
}

export type ArcadeGeometries =
    ReturnType<typeof createGeometries>
