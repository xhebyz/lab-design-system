import type { ComponentPropsWithoutRef } from 'react'

type ScrollableRegionProps = ComponentPropsWithoutRef<'div'> & { 'aria-labelledby': string }

export function ScrollableRegion({ className, ...props }: ScrollableRegionProps) {
  // Safari y navegadores anteriores necesitan un punto de tabulación para desplazar la región con el teclado.
  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
  return <div {...props} className={`lab-overflow ${className ?? ''}`} role="region" tabIndex={0} />
}
