import { tramaColors, tramaThemes } from '@seba-araos/tokens/trama'
import type { TramaTheme } from '@seba-araos/tokens/trama'
import { candidateMatrix, validateComposition } from './composition.js'
import type { TramaComposition, TramaCore } from './composition.js'

const presetSpecs = {
  personal: { angles: [0, 90, 180, 270], rotation: 0, separation: 0, color: 'foreground', core: true },
  lab: { angles: [0, 90, 180, 270], rotation: 45, separation: 56, color: 'operation', core: true },
  product: { angles: [0, 90, 180, 270], rotation: 0, separation: -18, color: 'node', core: true },
  data: { angles: [90, 270], rotation: 0, separation: 0, color: 'node', core: true },
  research: { angles: [0, 90, 180, 270], rotation: 45, separation: 24, color: 'foreground', core: true },
  infra: { angles: [0, 180], rotation: 0, separation: 48, color: 'foreground', core: true },
  unit: { angles: [0], rotation: 45, separation: 0, color: 'foreground', core: false },
} as const

export type TramaPreset = keyof typeof presetSpecs
export const tramaPresets: readonly TramaPreset[] = Object.freeze(Object.keys(presetSpecs) as TramaPreset[])

export interface TramaAppearance {
  theme?: TramaTheme
  monochrome?: boolean
  color?: string
  core?: Partial<TramaCore>
}

export interface TramaAdjustments extends TramaAppearance {
  rotation?: number
  separation?: number
}

export function transformTramaComposition(
  source: TramaComposition,
  { rotation, separation, theme, monochrome, color, core }: TramaAdjustments,
): TramaComposition {
  const composition = validateComposition(source)
  const ink = tramaThemes[theme ?? 'dark'].ink
  const themedFills: Readonly<Record<string, string>> = {
    [tramaColors.foreground]: ink,
    [tramaColors.node]: tramaThemes.light.link,
    [tramaColors.operation]: tramaThemes.light.operation,
  }
  return validateComposition({
    ...composition,
    rotation: rotation ?? composition.rotation,
    modules: composition.modules.map((module) => ({
      ...module,
      offset: separation ?? module.offset,
      color: color ?? (monochrome ? ink : theme === 'light' ? themedFills[module.color] ?? module.color : module.color),
    })),
    core: {
      ...composition.core,
      ...core,
      color: core?.color ?? (monochrome ? color ?? ink : composition.core.color),
    },
  })
}

export function getTramaPreset(preset: TramaPreset, adjustments: TramaAdjustments = {}): TramaComposition {
  if (!Object.hasOwn(presetSpecs, preset)) throw new TypeError('Unknown TRAMA preset')
  const spec = presetSpecs[preset]
  const matrix = candidateMatrix()
  const modules = matrix.modules.filter(({ rotation }) => (spec.angles as readonly number[]).includes(rotation))
  return transformTramaComposition({
    ...matrix,
    rotation: spec.rotation,
    core: { ...matrix.core, visible: spec.core },
    modules: modules.map((module) => ({ ...module, offset: spec.separation, color: tramaColors[spec.color] })),
  }, adjustments)
}

export function createTramaComposition(source: TramaComposition): TramaComposition {
  return validateComposition(source)
}
