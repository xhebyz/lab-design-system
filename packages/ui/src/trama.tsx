import {
  compositionShapes, compositionViewBox, createTramaPattern, getTramaPreset, patternShapes,
  styleTramaPattern, transformTramaComposition, validatePattern,
} from '@seba-araos/brand/trama'
import type {
  TramaAdjustments, TramaAppearance, TramaComposition, TramaFrame, TramaPatternComposition,
  TramaPatternOptions, TramaPatternPreset, TramaPreset,
} from '@seba-araos/brand/trama'

type TramaSource =
  | { preset?: TramaPreset; composition?: never }
  | { preset?: never; composition: TramaComposition }

type TramaSymbolOptions = TramaAdjustments & {
  /** Width and height of the SVG viewport, in CSS pixels. */
  size?: number
  /** Coordinate frame. A fixed frame must contain the composition and its margin. */
  frame?: TramaFrame
  /** Accessible name. An unnamed symbol is decorative. */
  label?: string
  className?: string
}

export type TramaSymbolProps = TramaSource & TramaSymbolOptions

export function TramaSymbol({
  preset = 'personal', composition, size = 64, frame = 'fit', label, className,
  rotation, separation, theme, monochrome, color, core,
}: TramaSymbolProps) {
  if (!Number.isFinite(size) || size <= 0) throw new RangeError('Invalid TRAMA symbol size')
  const adjustments = { rotation, separation, theme, monochrome, color, core }
  const model = composition
    ? transformTramaComposition(composition, adjustments)
    : getTramaPreset(preset, adjustments)
  const shapes = compositionShapes(model)
  const viewBox = compositionViewBox(shapes, { frame, padding: frame === 'fit' ? 8 : 0 })
  const name = label?.trim()

  return (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} width={size} height={size}
      viewBox={viewBox.join(' ')} role={name ? 'img' : undefined} aria-label={name || undefined}
      aria-hidden={name ? undefined : true} focusable="false">
      {shapes.map(({ points, color: fill }, index) => (
        <polygon key={index} fill={fill} points={points.map(([x, y]) => `${x},${y}`).join(' ')} />
      ))}
    </svg>
  )
}

export type TramaIdentityProps = TramaSource & Omit<TramaSymbolOptions, 'label'> & { name: string; subtitle?: string }

export function TramaIdentity({ name, subtitle, className, theme = 'dark', ...symbol }: TramaIdentityProps) {
  return (
    <div className={['trama-identity', className].filter(Boolean).join(' ')} data-trama-theme={theme}>
      <TramaSymbol {...symbol} theme={theme} />
      <div>
        <span className="trama-identity__name">{name}</span>
        {subtitle && <span className="trama-identity__subtitle">{subtitle}</span>}
      </div>
    </div>
  )
}

type TramaPatternSource =
  | { preset?: TramaPatternPreset; composition?: TramaComposition; pattern?: never }
  | { preset?: never; composition?: never; pattern: TramaPatternComposition }

export type TramaPatternProps = TramaPatternSource & Partial<TramaPatternOptions> & TramaAppearance & {
  label?: string
  className?: string
  size?: number
}

export function TramaPattern({
  preset, composition, pattern, label, className, size,
  theme, monochrome, color, core, ...options
}: TramaPatternProps) {
  if (size !== undefined && (!Number.isFinite(size) || size <= 0)) throw new RangeError('Invalid TRAMA pattern size')
  const source = pattern ? validatePattern({ ...pattern, ...options }) : createTramaPattern(preset, options, composition)
  const shapes = patternShapes(styleTramaPattern(source, { theme, monochrome, color, core }))
  const frame = compositionViewBox(shapes, { padding: 8 })
  const name = label?.trim()
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={frame.join(' ')} width={size}
      height={size === undefined ? undefined : size * frame[3] / frame[2]} className={className}
      role={name ? 'img' : undefined} aria-label={name || undefined}
      aria-hidden={name ? undefined : true} focusable="false">
      {shapes.map(({ points, color: fill }, index) => (
        <polygon key={index} fill={fill} points={points.map(([x, y]) => `${x},${y}`).join(' ')} />
      ))}
    </svg>
  )
}

export { TramaMagneticSurface } from './trama/magnetic/surface.js'
export type { MagneticStorage, TramaMagneticSurfaceProps } from './trama/magnetic/surface.js'
