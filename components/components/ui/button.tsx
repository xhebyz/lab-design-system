import type { ComponentProps } from 'react'
import { Slot } from 'radix-ui'
import { cn } from '../../lib/utils'

export function Button({
  className,
  variant = 'secondary',
  asChild,
  ...props
}: ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  asChild?: boolean
}) {
  const Component = asChild ? Slot.Root : 'button'
  return <Component className={cn('button', 'button-' + variant, className)} {...props} />
}
