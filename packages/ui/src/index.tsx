import { Slot } from '@radix-ui/react-slot'
import { forwardRef, useId } from 'react'
import type { ComponentPropsWithoutRef, ReactElement, ReactNode, Ref, RefAttributes } from 'react'

type ButtonStyle = {
  variant?: 'primary' | 'secondary' | 'ghost'
}

type NativeButtonProps = ComponentPropsWithoutRef<'button'> & ButtonStyle & { asChild?: false }
type SlottedButtonProps = ComponentPropsWithoutRef<'a'> & ButtonStyle & {
  asChild: true
  children: ReactElement
  disabled?: never
  type?: never
}

export type ButtonProps = NativeButtonProps | SlottedButtonProps

const ButtonRoot = forwardRef<HTMLElement, ButtonProps>(function Button({
  variant = 'secondary', className, children, ...props
}, ref) {
  const classes = ['lab-button', className].filter(Boolean).join(' ')

  if (props.asChild) {
    const { asChild, ...slotProps } = props
    return (
      <Slot {...slotProps} ref={ref} className={classes} data-variant={variant}>
        {children}
      </Slot>
    )
  }

  const { asChild, type = 'button', ...buttonProps } = props
  return (
    <button {...buttonProps} ref={ref as Ref<HTMLButtonElement>} className={classes} data-variant={variant} type={type}>
      {children}
    </button>
  )
})

export const Button = ButtonRoot as {
  (props: NativeButtonProps & RefAttributes<HTMLButtonElement>): ReactElement | null
  (props: SlottedButtonProps & RefAttributes<HTMLAnchorElement>): ReactElement | null
}

export type BadgeProps = ComponentPropsWithoutRef<'span'> & {
  tone?: 'neutral' | 'positive' | 'warning'
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return <span {...props} className={['lab-badge', className].filter(Boolean).join(' ')} data-tone={tone} />
}

export type SectionProps = Omit<ComponentPropsWithoutRef<'section'>, 'title'> & {
  title: ReactNode
  number?: string
  label?: string
  description?: ReactNode
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}

export function Section({
  title, number, label, description, headingAs: Heading = 'h2',
  className, children, ...props
}: SectionProps) {
  const titleId = useId()
  return (
    <section {...props} className={['lab-section', className].filter(Boolean).join(' ')} aria-labelledby={titleId}>
      {(number || label) && (
        <div className="lab-section__marker">
          {number && <span>{number}</span>}
          {label}
        </div>
      )}
      <Heading id={titleId} className="lab-section__title">{title}</Heading>
      {description != null && <div className="lab-section__description">{description}</div>}
      {children}
    </section>
  )
}

export { Metric, MetricComparison, DataSource, DataFreshness, Methodology } from './evidence.js'
export type {
  MetricProps, MetricComparisonProps, DataSourceProps, DataFreshnessProps, MethodologyProps,
} from './evidence.js'
export { DataTable, ChartContainer, DownloadData } from './datasets.js'
export type { DataColumn, DataTableProps, ChartContainerProps, DownloadDataProps } from './datasets.js'
export { TerritorySelector, ProjectHeader, ProjectFooter } from './projects.js'
export type {
  TerritoryOption, TerritoryGroup, TerritorySelectorProps, ProjectLink, ProjectHeaderProps, ProjectFooterProps,
} from './projects.js'
export { Formula } from './formula.js'
export type { FormulaProps } from './formula.js'
