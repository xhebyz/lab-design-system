
import {
    getTramaPreset,
    renderCompositionSvg,
} from '@seba-araos/brand/trama'

import { getArcadeTheme } from './theme'
import type { ArcadeTheme } from './theme'

import type {
    TramaPreset,
    TramaAdjustments,
} from '@seba-araos/brand/trama'

export interface ArcadeSprite {
    image: HTMLImageElement
    preset: TramaPreset
}

async function createSprite(
    preset: TramaPreset,
    adjustments: TramaAdjustments = {},
): Promise<ArcadeSprite> {
    const composition = getTramaPreset(
        preset,
        adjustments,
    )

    const svg = renderCompositionSvg(
        composition,
        {
            padding: 8,
            frame: 'fit',
        },
    )

    const image = new Image()
    image.src =
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

    await image.decode()

    return {
        image,
        preset,
    }
}

export async function loadSprites(
    mode: ArcadeTheme = 'dark',
) {
    const palette = getArcadeTheme(mode)

    const base: TramaAdjustments = {
        monochrome: true,
        color: palette.foreground,
        core: {
            color: palette.core,
        },
    }

    const [
        player,
        unit,
        data,
        product,
        research,
        infra,
        boss,
    ] = await Promise.all([
        createSprite('personal', {
            ...base,
        }),

        createSprite('unit', {
            ...base,
            rotation: 180,
        }),

        createSprite('data', {
            ...base,
        }),

        createSprite('product', {
            ...base,
        }),

        createSprite('research', {
            ...base,
            separation: 32,
        }),

        createSprite('infra', {
            ...base,
            color: palette.node,
        }),

        createSprite('lab', {
            ...base,
            color: palette.operation,
        }),
    ])

    return {
        player,
        unit,
        data,
        product,
        research,
        infra,
        boss,
    }
}

export type ArcadeSprites =
    Awaited<ReturnType<typeof loadSprites>>