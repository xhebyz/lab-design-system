import { useId } from 'react'
import type { ReactNode, SelectHTMLAttributes } from 'react'

export interface TerritoryOption {
  value: string
  label: string
  disabled?: boolean
}

export interface TerritoryGroup {
  label: string
  options: readonly TerritoryOption[]
}

export interface TerritorySelectorProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'multiple'> {
  label: string
  groups: readonly TerritoryGroup[]
  placeholder?: string
  hint?: string
}

export function TerritorySelector({ label, groups, placeholder, hint, id, className, ...props }: TerritorySelectorProps) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const hintId = hint ? `${generatedId}-hint` : undefined
  const describedBy = [props['aria-describedby'], hintId].filter(Boolean).join(' ') || undefined

  return (
    <div className="lab-territory">
      <label htmlFor={controlId}>{label}</label>
      {hint && <span id={hintId} className="lab-evidence-note">{hint}</span>}
      <select {...props} id={controlId} className={['lab-territory__select', className].filter(Boolean).join(' ')} aria-describedby={describedBy}>
        {placeholder && <option value="">{placeholder}</option>}
        {groups.map((group) => (
          <optgroup label={group.label} key={group.label}>
            {group.options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
          </optgroup>
        ))}
      </select>
    </div>
  )
}

export interface ProjectLink {
  label: string
  href: string
  current?: boolean
}

export interface ProjectHeaderProps {
  title: string
  description?: ReactNode
  eyebrow?: string
  links?: readonly ProjectLink[]
  headingAs?: 'h1' | 'h2' | 'h3'
}

export function ProjectHeader({ title, description, eyebrow, links, headingAs: Heading = 'h1' }: ProjectHeaderProps) {
  return (
    <header className="lab-project-header">
      {eyebrow && <p className="lab-project-kicker">{eyebrow}</p>}
      <Heading className="lab-project-header__title">{title}</Heading>
      {description != null && <div className="lab-project-header__description">{description}</div>}
      {!!links?.length && (
        <nav aria-label="Navegación del proyecto">
          <ul className="lab-project-links">
            {links.map((link) => <li key={link.href}><a href={link.href} aria-current={link.current ? 'page' : undefined}>{link.label}</a></li>)}
          </ul>
        </nav>
      )}
    </header>
  )
}

export interface ProjectFooterProps {
  title: string
  description?: ReactNode
  links?: readonly ProjectLink[]
  license?: ReactNode
}

export function ProjectFooter({ title, description, links, license }: ProjectFooterProps) {
  return (
    <footer className="lab-project-footer">
      <div>
        <p className="lab-project-footer__title">{title}</p>
        {description != null && <div>{description}</div>}
      </div>
      {!!links?.length && (
        <nav aria-label="Recursos del proyecto">
          <ul className="lab-project-links">
            {links.map((link) => <li key={link.href}><a href={link.href} aria-current={link.current ? 'page' : undefined}>{link.label}</a></li>)}
          </ul>
        </nav>
      )}
      {license != null && <div className="lab-evidence-note">{license}</div>}
    </footer>
  )
}
