import katex from 'katex'
import { useId } from 'react'
import type { ReactNode } from 'react'
import { ScrollableRegion } from './scrollable-region.js'

export interface FormulaProps {
  latex: string
  label: string
  description?: ReactNode
  fallback?: string
  displayMode?: boolean
}

export function Formula({
  latex, label, description, fallback = 'Fórmula no disponible.', displayMode = true,
}: FormulaProps) {
  const id = useId()
  let markup: string | undefined

  try {
    markup = katex.renderToString(latex, {
      displayMode,
      output: 'htmlAndMathml',
      trust: false,
      maxExpand: 500,
      maxSize: 10,
    })
  } catch (error) {
    if (!(error instanceof katex.ParseError)) throw error
  }

  return (
    <figure className="lab-evidence" aria-labelledby={id}>
      <figcaption id={id} className="lab-evidence-title">{label}</figcaption>
      {markup
        ? <ScrollableRegion className="lab-formula" aria-labelledby={id} dangerouslySetInnerHTML={{ __html: markup }} />
        : <p>{fallback}</p>}
      {description != null && <div className="lab-evidence-note">{description}</div>}
    </figure>
  )
}
