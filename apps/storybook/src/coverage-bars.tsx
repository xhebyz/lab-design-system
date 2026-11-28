import type { Territory } from './fixtures'

export function CoverageBars({ rows }: { rows: readonly Territory[] }) {
  return (
    <ul className="coverage-bars">
      {rows.map((row) => (
        <li key={row.id}>
          <span>{row.name}</span>
          <strong>{row.coverage} %</strong>
          <span className="coverage-bars__track" aria-hidden="true">
            <span style={{ inlineSize: `${row.coverage}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
