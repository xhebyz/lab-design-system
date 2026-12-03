import {
  compositionShapes, compositionViewBox, getTramaPreset, transformTramaComposition,
} from '@seba-araos/brand/trama'
import type {
  TramaAdjustments, TramaComposition, TramaFrame, TramaPreset,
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
