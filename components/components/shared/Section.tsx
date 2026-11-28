import type { ReactNode } from 'react'

export function Section({
  id,
  number,
  label,
  title,
  description,
  children,
}: {
  id: string
  number: string
  label: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section id={id} className="section" aria-labelledby={id + '-title'}>
      <div className="section-marker">
        <span>{number}</span>
        {label}
      </div>
      <h2 id={id + '-title'}>{title}</h2>
      <p className="intro">{description}</p>
      {children}
    </section>
  )
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'warning' | 'positive' | 'neutral'
}) {
  return <span className={'badge badge-' + tone}>{children}</span>
}
